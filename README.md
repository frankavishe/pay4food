# CravingBuilder Web App

Interactive drag-and-drop food customization web app with server-validated pricing and an M-Pesa STK Push checkout flow.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## M-Pesa setup

Copy `.env.example` to `.env.local` and add Safaricom/Vodacom sandbox or production credentials. Keep `MPESA_SIMULATE=true` for local demo payments. Set it to `false` when real STK Push credentials and a public callback URL are configured.
