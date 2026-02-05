# 🚀 Quick Start Guide

## ขั้นตอนการเริ่มต้นใช้งาน

### 1. ติดตั้ง Dependencies

```bash
npm install
```

### 2. ตั้งค่า Environment Variables

สร้างไฟล์ `.env`:

```bash
cp .env.example .env
```

แก้ไขไฟล์ `.env` และเพิ่ม Stripe API keys:

```env
PORT=3000
NODE_ENV=development
STRIPE_SECRET_KEY=sk_test_xxxxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx
APP_URL=http://localhost:3000
```

### 3. รันโปรเจกต์

```bash
# Development mode (with hot reload)
npm run start:dev

# Production mode
npm run build
npm run start:prod
```

### 4. ตรวจสอบการทำงาน

- API: http://localhost:3000
- Health Check: http://localhost:3000/health
- Swagger Docs: http://localhost:3000/api/docs

## 📝 ตัวอย่างการใช้งาน

### สร้าง Payment Intent

```bash
curl -X POST http://localhost:3000/payments/create-intent \
  -H "Content-Type: application/json" \
  -d '{
    "amount": 1000,
    "currency": "usd",
    "customerEmail": "test@example.com",
    "description": "Test payment"
  }'
```

### สร้าง Subscription

```bash
curl -X POST http://localhost:3000/subscriptions \
  -H "Content-Type: application/json" \
  -d '{
    "customerEmail": "test@example.com",
    "priceId": "price_xxxxx",
    "trialPeriodDays": 7
  }'
```

## 🔗 ข้อมูลเพิ่มเติม

ดู README.md สำหรับข้อมูลเพิ่มเติม

