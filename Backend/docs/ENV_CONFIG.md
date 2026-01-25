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
DATABASE_URL="postgresql://user:password@localhost:5432/dailyacc247?schema=public"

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
# EMAIL (Resend hoặc SMTP)
# ============================================
# Option 1: Resend
RESEND_API_KEY=re_xxxxx

# Option 2: SMTP
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM="DailyAcc247 <noreply@dailyacc247.com>"

# ============================================
# GOOGLE SHEETS (Excel Sync)
# ============================================
GOOGLE_SERVICE_ACCOUNT_EMAIL=your-service-account@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
TOPUP_SPREADSHEET_ID=your-topup-sheet-id
SKINS_SPREADSHEET_ID=your-skins-sheet-id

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
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/dailyacc247_dev"
PAYPAL_MODE=sandbox
```

### Staging

```bash
NODE_ENV=staging
DATABASE_URL="postgresql://user:pass@staging-db:5432/dailyacc247_staging"
PAYPAL_MODE=sandbox
```

### Production

```bash
NODE_ENV=production
DATABASE_URL="postgresql://user:pass@prod-db:5432/dailyacc247"
PAYPAL_MODE=live
```

---

## 🔧 Config Module Usage

```typescript
// config/configuration.ts
export default () => ({
  port: parseInt(process.env.PORT, 10) || 3001,
  database: {
    url: process.env.DATABASE_URL,
  },
  jwt: {
    secret: process.env.JWT_SECRET,
    accessExpiry: process.env.JWT_ACCESS_EXPIRY || '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    refreshExpiry: process.env.JWT_REFRESH_EXPIRY || '7d',
  },
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT, 10) || 6379,
    password: process.env.REDIS_PASSWORD,
  },
  payos: {
    clientId: process.env.PAYOS_CLIENT_ID,
    apiKey: process.env.PAYOS_API_KEY,
    checksumKey: process.env.PAYOS_CHECKSUM_KEY,
  },
  paypal: {
    clientId: process.env.PAYPAL_CLIENT_ID,
    clientSecret: process.env.PAYPAL_CLIENT_SECRET,
    mode: process.env.PAYPAL_MODE || 'sandbox',
  },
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

*Last updated: 2026-01-23*
