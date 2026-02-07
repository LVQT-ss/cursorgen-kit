# 🚀 DailyAcc247 Production Deployment Guide

## Prerequisites
- Docker Desktop installed and running
- Cloudflare account with domain configured
- Gmail account with App Password enabled

---

## Step 1: Setup Cloudflare Tunnel

1. Go to [Cloudflare Zero Trust Dashboard](https://one.dash.cloudflare.com/)
2. Navigate to **Networks → Tunnels**
3. Click **Create a tunnel**
4. Select connector: **Docker**
5. Copy the **Tunnel Token**
6. Configure Public Hostname:
   - Subdomain: `api`
   - Domain: `dailyacc247.com`
   - Service: `http://api:3001`

---

## Step 2: Prepare Environment

```bash
cd Backend

# Copy production env template
cp .env.prod.example .env.prod

# Edit with your actual values
notepad .env.prod
```

**Required values:**
- `DB_PASSWORD` - Strong database password
- `REDIS_PASSWORD` - Redis password
- `JWT_SECRET` - 32+ character secret
- `ENCRYPTION_KEY` - Exactly 32 characters
- `TUNNEL_TOKEN` - From Cloudflare

---

## Step 3: Deploy

```bash
# Build and start all services
docker-compose -f docker-compose.prod.yml --env-file .env.prod up -d --build

# Check status
docker-compose -f docker-compose.prod.yml ps

# View logs
docker-compose -f docker-compose.prod.yml logs -f api

# Run database migrations
docker-compose -f docker-compose.prod.yml exec api npx prisma migrate deploy

# Seed initial data (optional)
docker-compose -f docker-compose.prod.yml exec api npx prisma db seed
```

---

## Step 4: Verify

- API Health: `https://api.dailyacc247.com/api/v1/health`
- API Docs: `https://api.dailyacc247.com/api/docs`

---

## Commands Cheatsheet

```bash
# Stop all services
docker-compose -f docker-compose.prod.yml down

# Restart API only
docker-compose -f docker-compose.prod.yml restart api

# Update and redeploy
git pull
docker-compose -f docker-compose.prod.yml up -d --build api

# View database
docker-compose -f docker-compose.prod.yml exec postgres psql -U postgres -d dailyacc247

# Backup database
docker-compose -f docker-compose.prod.yml exec postgres pg_dump -U postgres dailyacc247 > backup.sql
```

---

## Troubleshooting

1. **API won't start**: Check logs with `docker-compose logs api`
2. **Database connection failed**: Verify DB_PASSWORD matches
3. **Tunnel not connecting**: Verify TUNNEL_TOKEN is correct
4. **CORS errors**: Add frontend URL to ALLOWED_ORIGINS

---

*Last updated: 2026-02-07*
