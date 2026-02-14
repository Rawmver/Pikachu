# WhatsApp AI Chatbot

A production-ready starter bot that receives WhatsApp messages through Meta's WhatsApp Cloud API, sends the message to OpenAI, and replies with an AI-generated response.

## Features

- Webhook verification endpoint for Meta (`GET /webhook`)
- Message handling endpoint (`POST /webhook`)
- OpenAI response generation via the Responses API
- WhatsApp reply delivery through Graph API
- Health check endpoint (`GET /health`)

## Prerequisites

- Node.js 18+
- A Meta developer app with WhatsApp Cloud API enabled
- A WhatsApp phone number ID and permanent access token
- An OpenAI API key

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file from `.env.example`:

   ```bash
   cp .env.example .env
   ```

3. Fill in all required values in `.env`.

## Run locally

```bash
npm run dev
```

The server runs on `http://localhost:3000` by default.

## Configure Meta Webhook

In Meta App Dashboard (WhatsApp > Configuration):

- Callback URL: `https://<your-public-url>/webhook`
- Verify token: value from `VERIFY_TOKEN`
- Subscribe to `messages` field

For local testing, use a tunnel like ngrok:

```bash
ngrok http 3000
```

Then use the generated HTTPS URL as Callback URL.

## Environment variables

See `.env.example`:

- `WHATSAPP_TOKEN`
- `WHATSAPP_PHONE_NUMBER_ID`
- `VERIFY_TOKEN`
- `OPENAI_API_KEY`
- `OPENAI_MODEL` (default `gpt-4o-mini`)
- `SYSTEM_PROMPT`
- `PORT`

## Test endpoints quickly

Health check:

```bash
curl http://localhost:3000/health
```

Webhook verify simulation:

```bash
curl "http://localhost:3000/webhook?hub.mode=subscribe&hub.verify_token=your_custom_verify_token&hub.challenge=12345"
```
