# 🏠 Self-Hosted GitHub Actions Runner — Setup Guide (Ubuntu VPS)

> **Tại sao Self-hosted Runner?** VPS dùng IP động → không thể SSH từ GitHub Actions.
> Runner tạo **outbound connection** → IP động không ảnh hưởng.

---

## Step 1: Tạo Runner Token trên GitHub

1. Vào repo `https://github.com/LVQT-ss/DailyAcc247_Backend`
2. **Settings** → **Actions** → **Runners** → **New self-hosted runner**
3. Chọn **OS: Linux**, **Architecture: x64**
4. Copy **token** hiển thị trên trang (dạng `AXXX...`)

---

## Step 2: Cài Runner trên Ubuntu VPS

SSH vào VPS rồi chạy lần lượt:

```bash
# 1. Tạo thư mục cho runner
mkdir ~/actions-runner && cd ~/actions-runner

# 2. Download runner (check version mới nhất trên GitHub page)
curl -o actions-runner-linux-x64.tar.gz -L \
  https://github.com/actions/runner/releases/download/v2.321.0/actions-runner-linux-x64-2.321.0.tar.gz

# 3. Giải nén
tar xzf ./actions-runner-linux-x64.tar.gz

# 4. Cài dependencies (Ubuntu cần)
sudo ./bin/installdependencies.sh

# 5. Cấu hình runner (paste token từ Step 1)
./config.sh --url https://github.com/LVQT-ss/DailyAcc247_Backend \
  --token YOUR_TOKEN_HERE \
  --name "dailyacc247-vps" \
  --labels "self-hosted,linux,x64" \
  --work "_work" \
  --unattended

# 6. Cài và chạy như System Service (tự start khi reboot)
sudo ./svc.sh install
sudo ./svc.sh start
```

---

## Step 3: Verify Runner Hoạt Động

```bash
# Kiểm tra service status
sudo ./svc.sh status

# Xem logs
journalctl -u actions.runner.LVQT-ss-DailyAcc247_Backend.dailyacc247-vps -f
```

Sau đó vào GitHub:
- **Settings → Actions → Runners** → thấy `dailyacc247-vps` 🟢 **Online**

---

## Step 4: Chuẩn Bị VPS Cho Deploy

Runner cần có sẵn các tool trên VPS:

```bash
# 1. Docker (nếu chưa có)
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# 2. Docker Compose plugin
sudo apt install docker-compose-plugin -y

# 3. Git (thường đã có sẵn)
sudo apt install git -y

# 4. Clone repo Backend vào VPS (nếu chưa có)
cd /opt
sudo mkdir dailyacc247 && sudo chown $USER:$USER dailyacc247
git clone https://github.com/LVQT-ss/DailyAcc247_Backend.git dailyacc247/Backend
cd dailyacc247/Backend

# 5. Tạo file .env.prod
cp .env.prod.example .env.prod
nano .env.prod  # Điền các giá trị thật
```

---

## Step 5: Thêm GitHub Secrets

Vào repo GitHub → **Settings → Secrets and variables → Actions** → **New repository secret**:

| Secret Name | Value |
|-------------|-------|
| `PROJECT_PATH` | `/opt/dailyacc247/Backend` (hoặc đường dẫn repo trên VPS) |

---

## Step 6: Test Deploy Pipeline

```bash
# Từ máy dev Windows, push code lên main
cd Backend
git add .
git commit -m "feat: CI/CD pipeline + Husky"
git push origin main
```

**Thứ tự tự động xảy ra:**
1. ⚡ GitHub Actions `ci.yml` chạy trên GitHub cloud (lint, test, build, e2e)
2. ✅ CI pass → trigger `deploy.yml`
3. 🏠 `deploy.yml` chạy trên **VPS runner** của bạn
4. 🐳 Runner tự động: `git pull` → `docker compose up --build` → `prisma migrate` → healthcheck
5. 🎉 Done — API đã được deploy!

---

## Quản Lý Runner

```bash
# Xem status
sudo ~/actions-runner/svc.sh status

# Restart runner
sudo ~/actions-runner/svc.sh stop
sudo ~/actions-runner/svc.sh start

# Xem logs real-time
journalctl -u actions.runner.LVQT-ss-DailyAcc247_Backend.dailyacc247-vps -f

# Gỡ runner (nếu cần)
sudo ~/actions-runner/svc.sh uninstall
~/actions-runner/config.sh remove --token YOUR_TOKEN
```

---

## FAQ

**Q: IP nhà đổi thì sao?**
A: Không ảnh hưởng. Runner tạo outbound connection tới GitHub, không cần static IP.

**Q: VPS reboot thì sao?**
A: Runner đã cài như systemd service → tự động start khi boot.

**Q: CI tests chạy ở đâu?**
A: CI (lint, test, build, e2e) chạy trên **GitHub cloud** (ubuntu-latest, free).
Chỉ **deploy** chạy trên VPS runner.
