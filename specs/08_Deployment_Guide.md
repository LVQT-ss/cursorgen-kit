# 08. Deployment Guide - KeyHay

> **Mục đích**: Hướng dẫn deploy hệ thống với kiến trúc: **Backend (Home Server + Cloudflare Tunnel)** + **Frontend (Vercel)**.

---

## 🎯 Architecture Overview (Home Lab Edition)

| Component | Technology | Deployment Host | Port (Internal/External) |
| :--- | :--- | :--- | :--- |
| **Frontend** | Next.js 14+ | **Vercel** (Global Edge) | `443` (Public) |
| **Backend API** | NestJS | **Home PC (Windows/Docker)** | `3001` (Internal Docker) |
| **Database** | PostgreSQL 16 | **Home PC (Windows/Docker)** | `5432` (Internal Docker) |
| **Tunnel** | Cloudflare Zero Trust | **Home PC (Docker)** | `Outbound 443` (No Port Forwarding) |

### 🌟 Tại sao dùng Cloudflare Tunnel?
*   ✅ **Không cần Static IP**: Hoạt động tốt với mạng gia đình IP động.
*   ✅ **Không cần Port Forwarding**: An toàn tuyệt đối, không mở port router.
*   ✅ **SSL/HTTPS Tự động**: Cloudflare lo chứng chỉ bảo mật.

---

## 🛠 1. Backend Deployment (Home Server via Docker)

Chúng ta sẽ thêm service `cloudflared` vào Docker Compose để tạo đường hầm kết nối ra ngoài.

### Bước 1: Setup Cloudflare Zero Trust
1.  Truy cập [Cloudflare Zero Trust Dashboard](https://one.dash.cloudflare.com/).
2.  Vào **Networks > Tunnels** -> chọn **Create a tunnel**.
3.  Chọn **Connector**: "Docker".
4.  Copy **Tunnel Token** (một chuỗi ký tự dài).
5.  Trong tab **Public Hostname**, cấu hình:
    *   **Subdomain**: `api` (ví dụ `api.KeyHay.com`)
    *   **Service**: `http://api:3001` (Lưu ý: dùng tên service `api` trong docker network, không phải localhost).

### Bước 2: Chuẩn bị file Docker Compose
Tạo file `Backend/docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  # 1. Database
  postgres:
    container_name: dailyacc247-postgres
    image: postgres:16-alpine
    restart: always
    environment:
      POSTGRES_DB: dailyacc247
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: ${DB_PASS}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - app_network

  # 2. Redis
  redis:
    container_name: dailyacc247-redis
    image: redis:7-alpine
    restart: always
    command: redis-server --save 60 1 --loglevel warning
    networks:
      - app_network

  # 3. Backend API
  api:
    container_name: dailyacc247-api
    build: .
    restart: always
    environment:
      NODE_ENV: production
      DATABASE_URL: postgresql://postgres:${DB_PASS}@postgres:5432/dailyacc247
      REDIS_HOST: redis
      # Các biến môi trường khác...
    ports:
      # Không cần expose port ra máy host, chỉ chạy trong network
      - "3001:3001" 
    depends_on:
      - postgres
      - redis
    networks:
      - app_network

  # 4. Cloudflare Tunnel (The Magic 🪄)
  tunnel:
    container_name: dailyacc247-tunnel
    image: cloudflare/cloudflared:latest
    restart: always
    command: tunnel run
    environment:
      - TUNNEL_TOKEN=${TUNNEL_TOKEN}
    networks:
      - app_network

volumes:
  postgres_data:

networks:
  app_network:
```

### Bước 3: Tạo file .env.prod
Trong cùng thư mục, tạo file `.env.prod`:
```bash
TUNNEL_TOKEN=eyJhIjoi... (Token lấy từ bước 1)
DB_PASS=secretpassword
# Các biến API Key khác...
```

### Bước 4: Chạy hệ thống
Tại thư mục Backend, chạy lệnh:
```powershell
docker-compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```
-> Hệ thống sẽ khởi động và Cloudflare Tunnel sẽ tự động kết nối `api.KeyHay.com` thẳng vào service `api` container của bạn.

---

## 🚀 2. Frontend Deployment (Vercel)

Giữ nguyên như cũ, chỉ cập nhật biến môi trường trỏ về domain Cloudflare.

1.  **Vercel Project Settings** -> **Environment Variables**.
2.  Set `NEXT_PUBLIC_API_URL` = `https://api.KeyHay.com` (Domain bạn đã setup trong Cloudflare Tunnel).
3.  Deploy lại Frontend.

---

## 💡 Lưu ý quan trọng cho Home Lab

1.  **Điện năng**: Đảm bảo máy tính chạy Backend / Docker luôn bật (24/7) hoặc cấu hình Wake-on-LAN nếu cần tiết kiệm điện.
2.  **Windows Docker Desktop**: Cần bật setting "Start Docker Desktop when you log in" để service tự chạy lại khi khởi động máy.
3.  **Tài nguyên**: Với cấu hình "Minimize Resources" của bạn, Docker này chỉ tốn khoảng 500MB-1GB RAM. Rất nhẹ nhàng cho máy cá nhân.

---
*Document Version: 2.0 (Home Lab + Cloudflare Tunnel Edition)*
