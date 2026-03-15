# Environment Configuration - Backend

> Tất cả environment variables cần thiết cho Backend.

---

## 📋 .env.example

```bash
# ============================================
# APPLICATION
# ============================================
NODE_ENV=development
PORT=3001
API_PREFIX=api/v1

# ============================================
# DATABASE (PostgreSQL)
# ============================================
DATABASE_URL="postgresql://postgres:password@localhost:5432/dailyacc247?schema=public"

# ============================================
# REDIS
# ============================================
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# ============================================
# JWT AUTHENTICATION
# ============================================
JWT_SECRET=your-super-secret-jwt-key-at-least-32-characters
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_SECRET=your-super-secret-refresh-key-at-least-32-characters
JWT_REFRESH_EXPIRY=7d

# ============================================
# ENCRYPTION (AES-256 for sensitive data)
# ============================================
ENCRYPTION_KEY=your-32-character-encryption-key

# ============================================
# PAYOS (Vietnamese Payment Gateway)
# ============================================
PAYOS_CLIENT_ID=your-client-id
PAYOS_API_KEY=your-api-key
PAYOS_CHECKSUM_KEY=your-checksum-key
PAYOS_WEBHOOK_URL=https://api.dailyacc247.com/api/v1/payments/payos/webhook

# ============================================
# PAYPAL
# ============================================
PAYPAL_CLIENT_ID=your-paypal-client-id
PAYPAL_CLIENT_SECRET=your-paypal-client-secret
PAYPAL_MODE=sandbox
# sandbox hoặc live
PAYPAL_WEBHOOK_ID=your-webhook-id

# ============================================
# CLOUDFLARE R2 (File Storage)
# ============================================
R2_ACCOUNT_ID=your-account-id
R2_ACCESS_KEY_ID=your-access-key
R2_SECRET_ACCESS_KEY=your-secret-key
R2_BUCKET_NAME=dailyacc247
R2_PUBLIC_URL=https://cdn.dailyacc247.com

# ============================================
# EMAIL (SMTP)
# ============================================
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM_NAME="DailyAcc247"

# ============================================
# GOOGLE SHEETS (Excel Sync)
# ============================================
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
TOPUP_SPREADSHEET_ID=your-topup-sheet-id
SKINS_SPREADSHEET_ID=your-skins-sheet-id

# ============================================
# GOOGLE OAUTH (Client-side Sign-In)
# ============================================
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com

# ============================================
# AI (Gemini)
# ============================================
GEMINI_API_KEY=your-gemini-api-key

# ============================================
# FRONTEND URL (CORS)
# ============================================
FRONTEND_URL=http://localhost:3000
ALLOWED_ORIGINS=http://localhost:3000,https://dailyacc247.com

# ============================================
# SENTRY (Error Monitoring)
# ============================================
SENTRY_DSN=https://xxx@sentry.io/xxx

# ============================================
# RATE LIMITING
# ============================================
RATE_LIMIT_TTL=60
RATE_LIMIT_MAX=100
```

---

## 📊 Full Env Var Reference (from `src/config/env.validation.ts`)

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `NODE_ENV` | No | `development` | `development` / `staging` / `production` / `test` |
| `PORT` | No | `3001` | Server port |
| `API_PREFIX` | No | `api/v1` | API route prefix |
| `DATABASE_URL` | **Yes** | — | PostgreSQL connection string |
| `REDIS_HOST` | No | `localhost` | Redis host |
| `REDIS_PORT` | No | `6379` | Redis port |
| `REDIS_PASSWORD` | No | — | Redis password (optional) |
| `REDIS_DB` | No | `0` | Redis database number |
| `JWT_SECRET` | **Yes** | — | Min 32 chars |
| `JWT_ACCESS_EXPIRY` | No | `15m` | Access token lifetime |
| `JWT_REFRESH_SECRET` | **Yes** | — | Min 32 chars, must differ from JWT_SECRET |
| `JWT_REFRESH_EXPIRY` | No | `7d` | Refresh token lifetime |
| `ENCRYPTION_KEY` | **Yes** | — | Exactly 32 chars for AES-256 |
| `PAYOS_CLIENT_ID` | **Yes** | — | PayOS client ID |
| `PAYOS_API_KEY` | **Yes** | — | PayOS API key |
| `PAYOS_CHECKSUM_KEY` | **Yes** | — | PayOS checksum key |
| `PAYOS_WEBHOOK_URL` | **Yes** | — | PayOS webhook callback URL |
| `PAYPAL_CLIENT_ID` | **Yes** | — | PayPal client ID |
| `PAYPAL_CLIENT_SECRET` | **Yes** | — | PayPal client secret |
| `PAYPAL_MODE` | No | `sandbox` | `sandbox` or `live` |
| `PAYPAL_WEBHOOK_ID` | No | — | PayPal webhook ID for verification |
| `R2_ACCOUNT_ID` | No | — | Cloudflare R2 account ID |
| `R2_ACCESS_KEY_ID` | No | — | R2 access key |
| `R2_SECRET_ACCESS_KEY` | No | — | R2 secret key |
| `R2_BUCKET_NAME` | No | `KeyHay` | R2 bucket name |
| `R2_PUBLIC_URL` | No | — | R2 CDN public URL |
| `RESEND_API_KEY` | No | — | Resend email API key (alternative to SMTP) |
| `SMTP_HOST` | No | — | SMTP server host |
| `SMTP_PORT` | No | — | SMTP server port |
| `SMTP_USER` | No | — | SMTP username / from email |
| `SMTP_PASS` | No | — | SMTP password |
| `SMTP_FROM` | No | — | Validated by env schema but unused by mail service; see `SMTP_FROM_NAME` |
| `SMTP_FROM_NAME` | No | `DailyAcc247` | Display name for outgoing emails (read directly by `MailService`) |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | No | — | Google Sheets service account |
| `GOOGLE_PRIVATE_KEY` | No | — | Google Sheets private key |
| `TOPUP_SPREADSHEET_ID` | No | — | Topup spreadsheet ID |
| `SKINS_SPREADSHEET_ID` | No | — | Skins spreadsheet ID |
| `GOOGLE_CLIENT_ID` | No | — | Google OAuth client ID for Sign-In |
| `GEMINI_API_KEY` | No | — | Google Gemini AI API key |
| `FRONTEND_URL` | No | `http://localhost:3000` | Frontend URL for CORS and email links |
| `ALLOWED_ORIGINS` | No | `http://localhost:3000` | Comma-separated CORS origins |
| `SENTRY_DSN` | No | — | Sentry error monitoring DSN |
| `RATE_LIMIT_TTL` | No | `60` | Rate limit window (seconds) |
| `RATE_LIMIT_MAX` | No | `100` | Max requests per window |

> **Note on SMTP_FROM vs SMTP_FROM_NAME:** `env.validation.ts` validates `SMTP_FROM` (optional string) and `configuration.ts` maps it to `email.smtp.from`. However, `MailService` reads `SMTP_FROM_NAME` directly from `ConfigService` as the sender display name and uses `SMTP_USER` as the from email address. The actual `.env.example` uses `SMTP_FROM_NAME`. For production, set `SMTP_FROM_NAME` to control the email sender name.

---

## 🔐 Security Notes

### Secrets Management

| Variable | Độ nhạy cảm | Lưu ý |
|----------|-------------|-------|
| `JWT_SECRET` | 🔴 Critical | Tối thiểu 32 ký tự, random |
| `JWT_REFRESH_SECRET` | 🔴 Critical | Khác với JWT_SECRET |
| `ENCRYPTION_KEY` | 🔴 Critical | Chính xác 32 ký tự cho AES-256 |
| `DATABASE_URL` | 🔴 Critical | Chứa password DB |
| `PAYPAL_CLIENT_SECRET` | 🔴 Critical | Never commit |
| `PAYOS_API_KEY` | 🔴 Critical | Never commit |
| `GOOGLE_PRIVATE_KEY` | 🔴 Critical | Service account key |
| `GEMINI_API_KEY` | 🟡 Sensitive | AI API key |

### Best Practices

```bash
# ❌ KHÔNG BAO GIỜ
git add .env
# Commit file chứa secrets

# ✅ LUÔN
# 1. Thêm .env vào .gitignore
echo ".env" >> .gitignore

# 2. Dùng .env.example cho template
cp .env .env.example
# Xóa values, chỉ giữ keys

# 3. Dùng secret manager trong production
# - AWS Secrets Manager
# - HashiCorp Vault
# - Doppler
```

---

## 🌍 Environment-specific

### Development

```bash
NODE_ENV=development
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/dailyacc247?schema=public"
PAYPAL_MODE=sandbox
```

### Staging

```bash
NODE_ENV=staging
DATABASE_URL="postgresql://user:pass@staging-db:5432/dailyacc247_staging?schema=public"
PAYPAL_MODE=sandbox
```

### Production

```bash
NODE_ENV=production
DATABASE_URL="postgresql://user:pass@prod-db:5432/dailyacc247?schema=public"
PAYPAL_MODE=live
```

---

## 🔧 Config Module Usage

```typescript
// config/configuration.ts — actual structure (abridged)
export default () => ({
  port: env.PORT,
  apiPrefix: env.API_PREFIX,
  nodeEnv: env.NODE_ENV,
  database: { url: env.DATABASE_URL },
  redis: {
    host: env.REDIS_HOST,
    port: env.REDIS_PORT,
    password: env.REDIS_PASSWORD,
    db: env.REDIS_DB,
  },
  jwt: {
    secret: env.JWT_SECRET,
    accessExpiry: env.JWT_ACCESS_EXPIRY,
    refreshSecret: env.JWT_REFRESH_SECRET,
    refreshExpiry: env.JWT_REFRESH_EXPIRY,
  },
  encryption: { key: env.ENCRYPTION_KEY },
  payos: {
    clientId: env.PAYOS_CLIENT_ID,
    apiKey: env.PAYOS_API_KEY,
    checksumKey: env.PAYOS_CHECKSUM_KEY,
    webhookUrl: env.PAYOS_WEBHOOK_URL,
  },
  paypal: {
    clientId: env.PAYPAL_CLIENT_ID,
    clientSecret: env.PAYPAL_CLIENT_SECRET,
    mode: env.PAYPAL_MODE,
    webhookId: env.PAYPAL_WEBHOOK_ID,
  },
  r2: {
    accountId: env.R2_ACCOUNT_ID,
    accessKeyId: env.R2_ACCESS_KEY_ID,
    secretAccessKey: env.R2_SECRET_ACCESS_KEY,
    bucketName: env.R2_BUCKET_NAME,
    publicUrl: env.R2_PUBLIC_URL,
  },
  email: {
    resendApiKey: env.RESEND_API_KEY,
    smtp: {
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
      from: env.SMTP_FROM,
    },
  },
  googleSheets: {
    serviceAccountEmail: env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    privateKey: env.GOOGLE_PRIVATE_KEY,
    topupSpreadsheetId: env.TOPUP_SPREADSHEET_ID,
    skinsSpreadsheetId: env.SKINS_SPREADSHEET_ID,
  },
  frontend: {
    url: env.FRONTEND_URL,
    allowedOrigins: env.ALLOWED_ORIGINS.split(','),
  },
  sentry: { dsn: env.SENTRY_DSN },
  rateLimit: { ttl: env.RATE_LIMIT_TTL, max: env.RATE_LIMIT_MAX },
  ai: { geminiApiKey: env.GEMINI_API_KEY },
});

// Usage in service
@Injectable()
export class PaymentService {
  constructor(private configService: ConfigService) {}
  
  getPayPalConfig() {
    return {
      clientId: this.configService.get('paypal.clientId'),
      clientSecret: this.configService.get('paypal.clientSecret'),
    };
  }
}
```

---

## ⚡ Backend Performance & Scaling

### Multi-Instance Configuration
Để tận dụng tối đa CPU đa nhân, backend có thể chạy nhiều instance load balancing qua PM2 hoặc Kubernetes:

| Port | Description |
|------|-------------|
| 3001 | **Main Instance** (API & Admin) |
| 3002 | **Worker 1** (Background Jobs, Queue) |
| 3003 | **Worker 2** (Websockets Chat) |
| 3004 | **Worker 3** (Backup / Failover) |

### ⚠️ Local Development Troubleshooting
Khi chạy nhiều instance locally, có thể gặp lỗi **File Locking** với Prisma/SQLite/Filesystem:

**Lỗi**: `EPERM: operation not permitted, rename ... query_engine-windows.dll.node`
**Nguyên nhân**: Nhiều process cùng tranh chấp file binary của Prisma.

**Khắc phục**:
1. Chỉ chạy **1 instance** (Port 3001) khi đang dev/coding.
2. Nếu gặp lỗi, tắt hết terminal và kill process:
   ```powershell
   # Kill all node processes on ports 3001-3004
   Stop-Process -Name "node" -Force
   ```

---

*Last updated: 2026-03-15*
