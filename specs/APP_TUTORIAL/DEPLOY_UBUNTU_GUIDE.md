# 🖥️ Hướng dẫn Deploy Backend lên Ubuntu Server

> **Version**: 1.0  
> **Last Updated**: 2026-02-08

---

## 📋 Architecture

```
[Internet] → [Cloudflare Tunnel] → [Ubuntu Server]
                                      ├── API (NestJS) :3001
                                      ├── PostgreSQL   :5432
                                      └── Redis        :6379
```

---

## Bước 1: Chuẩn bị Ubuntu Server

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo apt install docker-compose-plugin -y

# Logout và login lại
exit
```

---

## Bước 2: Clone project

```bash
mkdir -p ~/apps && cd ~/apps
git clone https://github.com/YOUR_USERNAME/DailyAcc247.git
cd DailyAcc247/Backend
```

---

## Bước 3: Tạo Cloudflare Tunnel

1. Vào https://one.dash.cloudflare.com/
2. **Networks → Tunnels → Create a tunnel**
3. Chọn **Cloudflared** → Đặt tên: `dailyacc247-api`
4. Copy **Tunnel Token**
5. Configure Public Hostname:
   - Subdomain: `api`
   - Domain: `dailyacc247.com`
   - Service: `http://api:3001`

---

## Bước 4: Tạo .env.prod

```bash
cp .env.prod.example .env.prod
nano .env.prod
```

**Sửa các giá trị:**
```env
DB_PASSWORD=MySecureP@ssword2024!
REDIS_PASSWORD=RedisSecureP@ss!
JWT_SECRET=your-super-long-jwt-secret-key!!
ENCRYPTION_KEY=exactly32charactersforaes256key
ALLOWED_ORIGINS=https://dailyacc247.com,https://www.dailyacc247.com
TUNNEL_TOKEN=eyJhIjoiNGQ...
```

---

## Bước 5: Deploy

```bash
# Build và start
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build

# Kiểm tra logs
docker compose -f docker-compose.prod.yml logs -f
```

---

## Bước 6: Setup Database

```bash
# Chạy migrations
docker compose -f docker-compose.prod.yml exec api npx prisma migrate deploy

# Seed dữ liệu mẫu (optional)
docker compose -f docker-compose.prod.yml exec api npx prisma db seed
```

---

## Bước 7: Verify

- **API Health**: https://api.dailyacc247.com/api/v1/health
- **API Docs**: https://api.dailyacc247.com/api/docs

---

## 📌 Commands thường dùng

| Lệnh | Mô tả |
|------|-------|
| `docker compose -f docker-compose.prod.yml ps` | Xem status |
| `docker compose -f docker-compose.prod.yml restart api` | Restart API |
| `docker compose -f docker-compose.prod.yml down` | Stop tất cả |
| `docker compose -f docker-compose.prod.yml logs -f api` | Xem logs |

---

## 🔧 Troubleshooting

| Vấn đề | Giải pháp |
|--------|-----------|
| Tunnel không kết nối | Kiểm tra TUNNEL_TOKEN |
| API lỗi database | Check DB_PASSWORD khớp |
| CORS errors | Thêm domain vào ALLOWED_ORIGINS |
