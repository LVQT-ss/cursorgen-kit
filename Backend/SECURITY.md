# 🔒 DailyAcc247 Security Guide

## Security Layers

### 1. API Protection
| Feature | Status | Description |
|---------|--------|-------------|
| Rate Limiting | ✅ | `ThrottlerGuard` - prevents DDoS/brute force |
| HTTP Headers | ✅ | `helmet` - XSS, clickjacking, MIME protection |
| Input Validation | ✅ | `ValidationPipe` - whitelist, transform |
| JWT Auth | ✅ | Stateless authentication with expiry |
| Password Hashing | ✅ | bcrypt with salt rounds |
| Data Encryption | ✅ | AES-256-CBC for sensitive data |
| CORS | ✅ | Restricted to allowed origins |

### 2. Network Protection (Cloudflare)
- DDoS protection (free tier)
- SSL/TLS termination
- Zero Trust tunnel (no exposed ports)
- Bot protection
- WAF rules available

### 3. Database Security
- PostgreSQL in Docker (isolated network)
- Strong password authentication
- No external port exposure
- Encrypted connections (available)

---

## Database Backup

### 🚀 Automated Backup to Cloudflare R2 (Recommended)

**Prerequisites:**
1. Install AWS CLI: `pip install awscli` or `choco install awscli`
2. Configure R2 environment variables in your system

**Linux/Mac (Cron):**
```bash
# Set environment variables
export R2_ACCOUNT_ID=your-account-id
export R2_ACCESS_KEY_ID=your-access-key
export R2_SECRET_ACCESS_KEY=your-secret-key
export R2_BUCKET_NAME=dailyacc247

# Schedule weekly backup (Sunday 2 AM)
crontab -e
0 2 * * 0 /path/to/Backend/scripts/backup-to-r2.sh >> /var/log/dailyacc247-backup.log 2>&1
```

**Windows (Task Scheduler):**
1. Set environment variables in System Properties
2. Create Task → Weekly (Sunday 2 AM)
3. Action: `C:\path\to\Backend\scripts\backup-to-r2.bat`

### Scripts Available:
| Script | Purpose |
|--------|---------|
| `backup-to-r2.sh` | Backup + Upload to R2 (Linux) |
| `backup-to-r2.bat` | Backup + Upload to R2 (Windows) |
| `restore-from-r2.sh` | Download + Restore from R2 |
| `backup.sh` | Local backup only (Linux) |
| `backup.bat` | Local backup only (Windows) |

### Manual Backup
```bash
docker exec dailyacc247_postgres pg_dump -U postgres dailyacc247 > backup.sql
```

### Restore from R2
```bash
# List available backups
./scripts/restore-from-r2.sh

# Restore specific backup
./scripts/restore-from-r2.sh db_backup_20260207_020000.sql.gz
```

---

## Environment Variables Security

### Required Secrets
```env
# Strong random values (32+ chars)
JWT_SECRET=use-openssl-rand-base64-32
ENCRYPTION_KEY=exactly-32-characters-here01234

# Strong passwords (16+ chars, mixed case, numbers, symbols)
DB_PASSWORD=P@ssw0rd!2026SecureDb
REDIS_PASSWORD=R3d1s$ecure2026
```

### Generate Secure Keys
```bash
# JWT Secret
openssl rand -base64 32

# Encryption Key (exactly 32 chars)
openssl rand -hex 16
```

---

## Recommended Additional Security

- [ ] Enable 2FA for admin accounts
- [ ] Set up fail2ban on server
- [ ] Configure firewall (ufw)
- [ ] Enable audit logging
- [ ] Regular dependency updates
- [ ] Penetration testing before launch

---

*Last updated: 2026-02-07*
