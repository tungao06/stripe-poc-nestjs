# Stripe Payment Gateway - NestJS Integration

โปรเจกต์ NestJS สำหรับการรวม Stripe Payment Gateway ที่พร้อมใช้งานใน production

## 🚀 คุณสมบัติ

- ✅ **Payment Intents** - สร้างและจัดการการชำระเงินแบบครั้งเดียว
- ✅ **Subscriptions** - จัดการการสมัครสมาชิกและ subscription plans
- ✅ **Webhooks** - รับและประมวลผล webhook events จาก Stripe
- ✅ **Error Handling** - จัดการ errors อย่างเป็นระบบ
- ✅ **Validation** - ใช้ class-validator สำหรับ input validation
- ✅ **Swagger Documentation** - API documentation อัตโนมัติ
- ✅ **TypeScript** - Type-safe codebase
- ✅ **Production Ready** - โครงสร้างที่พร้อมใช้งานใน production

## 📋 ความต้องการของระบบ

- Node.js >= 18.x
- npm หรือ yarn
- Stripe Account (สำหรับ API keys)

## 🛠️ การติดตั้ง

1. **Clone และติดตั้ง dependencies**

```bash
npm install
```

2. **ตั้งค่า Environment Variables**

สร้างไฟล์ `.env` จาก `.env.example`:

```bash
cp .env.example .env
```

แก้ไขไฟล์ `.env` และเพิ่ม Stripe API keys ของคุณ:

```env
PORT=3000
NODE_ENV=development

STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here

APP_URL=http://localhost:3000
```

3. **รันโปรเจกต์**

```bash
# Development mode
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

## 📚 API Documentation

เมื่อรันโปรเจกต์แล้ว สามารถเข้าดู Swagger documentation ได้ที่:

```
http://localhost:3000/api/docs
```

## 🔌 API Endpoints

### Payment Endpoints

#### สร้าง Payment Intent
```http
POST /payments/create-intent
Content-Type: application/json

{
  "amount": 1000,
  "currency": "usd",
  "customerEmail": "customer@example.com",
  "description": "Payment for order #123"
}
```

#### ดู Payment Intent
```http
GET /payments/intent/:id
```

#### ยืนยัน Payment
```http
POST /payments/confirm
Content-Type: application/json

{
  "paymentIntentId": "pi_xxxxx"
}
```

#### ยกเลิก Payment
```http
POST /payments/cancel/:id
```

#### ดูรายการ Payments
```http
GET /payments?limit=10&startingAfter=pi_xxxxx
```

### Subscription Endpoints

#### สร้าง Subscription
```http
POST /subscriptions
Content-Type: application/json

{
  "customerEmail": "customer@example.com",
  "priceId": "price_xxxxx",
  "trialPeriodDays": 7
}
```

#### ดู Subscription
```http
GET /subscriptions/:id
```

#### อัปเดต Subscription
```http
PUT /subscriptions/:id
Content-Type: application/json

{
  "priceId": "price_new_xxxxx",
  "cancelAtPeriodEnd": false
}
```

#### ยกเลิก Subscription
```http
DELETE /subscriptions/:id?immediately=true
```

#### ดูรายการ Subscriptions
```http
GET /subscriptions?customerId=cus_xxxxx&limit=10
```

### Webhook Endpoint

#### Stripe Webhook
```http
POST /webhooks/stripe
Stripe-Signature: t=xxx,v1=xxx
```

## 🔐 Webhook Setup

1. **สร้าง Webhook Endpoint ใน Stripe Dashboard**

   - ไปที่ Stripe Dashboard > Developers > Webhooks
   - คลิก "Add endpoint"
   - URL: `https://yourdomain.com/webhooks/stripe`
   - เลือก events ที่ต้องการรับ:
     - `payment_intent.succeeded`
     - `payment_intent.payment_failed`
     - `customer.subscription.created`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `invoice.payment_succeeded`
     - `invoice.payment_failed`

2. **คัดลอก Webhook Secret**

   - หลังจากสร้าง webhook endpoint แล้ว
   - คลิกที่ endpoint เพื่อดู details
   - คัดลอก "Signing secret" (เริ่มต้นด้วย `whsec_`)
   - ใส่ในไฟล์ `.env` เป็น `STRIPE_WEBHOOK_SECRET`

3. **ทดสอบ Webhook (Development)**

   ```bash
   # ใช้ Stripe CLI สำหรับ local testing
   stripe listen --forward-to localhost:3000/webhooks/stripe
   ```

## 📁 โครงสร้างโปรเจกต์

```
src/
├── common/              # Shared utilities
│   ├── dto/            # Common DTOs
│   ├── filters/        # Exception filters
│   └── interceptors/   # Response interceptors
├── config/             # Configuration
├── payment/            # Payment module
│   ├── dto/           # Payment DTOs
│   ├── payment.controller.ts
│   ├── payment.service.ts
│   └── payment.module.ts
├── subscription/       # Subscription module
│   ├── dto/           # Subscription DTOs
│   ├── subscription.controller.ts
│   ├── subscription.service.ts
│   └── subscription.module.ts
├── stripe/            # Stripe core module
│   ├── stripe.service.ts
│   └── stripe.module.ts
├── webhook/           # Webhook module
│   ├── webhook.controller.ts
│   ├── webhook.service.ts
│   └── webhook.module.ts
├── app.module.ts      # Root module
└── main.ts            # Application entry point
```

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 🔒 Security Best Practices

1. **Environment Variables**
   - อย่า commit `.env` file
   - ใช้ environment variables ใน production
   - ใช้ secrets management service (AWS Secrets Manager, etc.)

2. **Webhook Verification**
   - ตรวจสอบ webhook signature ทุกครั้ง
   - ใช้ webhook secret จาก Stripe Dashboard

3. **API Keys**
   - ใช้ test keys สำหรับ development
   - ใช้ live keys เฉพาะใน production
   - หมุนเวียน keys เป็นประจำ

4. **HTTPS**
   - ใช้ HTTPS เสมอใน production
   - Stripe ต้องการ HTTPS สำหรับ webhooks

## 🚀 Deployment

### Production Checklist

- [ ] ตั้งค่า environment variables ทั้งหมด
- [ ] ใช้ production Stripe keys
- [ ] ตั้งค่า webhook endpoint ใน Stripe Dashboard
- [ ] เปิดใช้งาน HTTPS
- [ ] ตั้งค่า CORS ให้เหมาะสม
- [ ] เปิดใช้งาน logging และ monitoring
- [ ] ทดสอบ webhook endpoints
- [ ] ตั้งค่า rate limiting (ถ้าจำเป็น)

### Environment Variables สำหรับ Production

```env
NODE_ENV=production
PORT=3000
STRIPE_SECRET_KEY=sk_live_xxxxx
STRIPE_PUBLISHABLE_KEY=pk_live_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx
APP_URL=https://yourdomain.com
ALLOWED_ORIGINS=https://yourdomain.com,https://app.yourdomain.com
```

## 📝 License

MIT

## 🤝 Support

สำหรับคำถามหรือปัญหา กรุณาเปิด issue ใน repository นี้

---

**หมายเหตุ**: โปรดตรวจสอบให้แน่ใจว่าคุณได้อ่านและเข้าใจ [Stripe Documentation](https://stripe.com/docs) ก่อนใช้งานใน production

