# VietQR Node.js & TypeScript SDK

Official polyglot client library for **VietQR (NAPAS 247 & EMVCo)**, supporting Express.js, Next.js, Fastify, and NestJS.

## Installation

```bash
npm install @vietqr/core-sdk
# or
pnpm add @vietqr/core-sdk
# or
yarn add @vietqr/core-sdk
```

---

## ⚡ Quickstart

```typescript
import { VietQR, QuickLink, BankCatalog } from '@vietqr/core-sdk';

// 1. Generate standard EMVCo VietQR string
const qrCode = VietQR.build({
  bank: 'MB', // Bank shortName or BIN (e.g. '970422')
  account: '0352350917',
  amount: 50000,
  memo: 'DON HANG #1234',
  accountName: 'NGUYEN VAN A'
});

// 2. Generate self-hosted visual QuickLink image URL
const imageUrl = QuickLink.create('970422', '0352350917')
  .setAmount(50000)
  .setMemo('DON HANG #1234')
  .setTemplate('compact2')
  .setDomain('https://qr.yourdomain.com')
  .toUrl();

// 3. Lookup bank by BIN or Short Name
const mb = BankCatalog.find('MB');
console.log(mb?.name, mb?.bin);
```

---

## 🚀 Express.js Integration

```typescript
import express from 'express';
import { createVietQRExpressHandler } from '@vietqr/core-sdk';

const app = express();
app.use(express.json());

// Mount VietQR API endpoints at /api/vietqr
app.use('/api/vietqr', createVietQRExpressHandler({
  defaultBank: '970422',
  defaultAccount: '0352350917',
  gatewayUrl: 'https://qr.yourdomain.com'
}));

app.listen(3000, () => console.log('Server running on port 3000'));
```

Endpoints automatically exposed:
- `POST /api/vietqr/generate` -> `{ qrCode: "...", success: true }`
- `GET /api/vietqr/quicklink` -> `{ url: "...", success: true }`
- `GET /api/vietqr/banks` -> List of 62+ supported banks
- `GET /api/vietqr/deeplinks` -> 44+ mobile banking app links

---

## 🌐 Next.js (App Router) Integration

In `app/api/vietqr/route.ts`:
```typescript
import { createVietQRNextHandler } from '@vietqr/core-sdk';

const handler = createVietQRNextHandler({
  defaultBank: process.env.VIETQR_DEFAULT_BANK || '970422',
  defaultAccount: process.env.VIETQR_DEFAULT_ACCOUNT,
  gatewayUrl: process.env.VIETQR_GATEWAY_URL,
});

export { handler as GET, handler as POST };
```
