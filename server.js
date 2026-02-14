const express = require('express');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(express.json());

const {
  PORT = 3000,
  VERIFY_TOKEN,
  WHATSAPP_TOKEN,
  WHATSAPP_PHONE_NUMBER_ID,
  OPENAI_API_KEY,
  OPENAI_MODEL = 'gpt-4o-mini',
  SYSTEM_PROMPT = 'You are a helpful WhatsApp assistant.'
} = process.env;

if (!VERIFY_TOKEN || !WHATSAPP_TOKEN || !WHATSAPP_PHONE_NUMBER_ID || !OPENAI_API_KEY) {
  console.warn('Missing required environment variables. Check .env.example for setup.');
}

app.get('/health', (_req, res) => {
  res.status(200).send('ok');
});

// Meta webhook verification
app.get('/webhook', (req, res) => {
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode === 'subscribe' && token === VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }

  return res.sendStatus(403);
});

app.post('/webhook', async (req, res) => {
  try {
    const entry = req.body?.entry?.[0];
    const change = entry?.changes?.[0];
    const value = change?.value;
    const message = value?.messages?.[0];

    if (!message) {
      return res.sendStatus(200);
    }

    const sender = message.from;
    const incomingText = message?.text?.body;

    if (!incomingText) {
      await sendWhatsAppMessage(sender, 'I can currently respond to text messages only.');
      return res.sendStatus(200);
    }

    const aiReply = await generateAIReply(incomingText);
    await sendWhatsAppMessage(sender, aiReply);

    return res.sendStatus(200);
  } catch (error) {
    console.error('Webhook processing error:', error?.response?.data || error.message || error);
    return res.sendStatus(500);
  }
});

async function generateAIReply(userText) {
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${OPENAI_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      input: [
        {
          role: 'system',
          content: SYSTEM_PROMPT
        },
        {
          role: 'user',
          content: userText
        }
      ]
    })
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`OpenAI API error ${response.status}: ${errorBody}`);
  }

  const data = await response.json();
  const outputText = data.output_text?.trim();

  return outputText || 'Sorry, I could not generate a response right now.';
}

async function sendWhatsAppMessage(to, text) {
  const response = await fetch(
    `https://graph.facebook.com/v20.0/${WHATSAPP_PHONE_NUMBER_ID}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${WHATSAPP_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to,
        type: 'text',
        text: { body: text }
      })
    }
  );

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`WhatsApp API error ${response.status}: ${errorBody}`);
  }

  return response.json();
}

app.listen(PORT, () => {
  console.log(`WhatsApp AI chatbot server is running on port ${PORT}`);
});
