# Hướng Dẫn Backup & Restore Database

Hướng dẫn chi tiết cách backup, restore và thiết lập auto backup cho PostgreSQL database.

---

## 📁 Cấu Trúc Files

```
Backend/
├── backups/                    # Thư mục lưu backup files local (git ignored)
│   ├── db_backup_local.sql     # File dump gần nhất
│   └── db_backup_local.zip     # File nén
├── scripts/
│   ├── backup.bat              # Script backup cho Windows
│   ├── backup.sh               # Script backup cho Ubuntu/VPS
│   ├── backup-to-r2.bat        # Backup + upload R2 (Windows)
│   ├── backup-to-r2.sh         # Backup + upload R2 (Ubuntu)
│   ├── restore.sh              # Script restore database (Ubuntu)
│   └── restore-from-r2.sh      # Restore từ R2 cloud

/home/dailyacc247/backups/      # Thư mục backup trên VPS
Cloudflare R2: dailyacc247/backups/   # Cloud storage
```

> ⚠️ Folder `Backend/backups/` đã được thêm vào `.gitignore` — không push lên GitHub.

---

## 🔄 Chuyển Database Từ Windows Lên VPS

### Khi nào cần dùng?
- Sau khi phát triển xong trên local, muốn đưa toàn bộ data lên production
- Khi cần sync data mới nhất từ dev → VPS

### Bước 1: Dump database trên Windows (PowerShell)

> ⚠️ **QUAN TRỌNG:** KHÔNG dùng `>` để redirect vì PowerShell ghi file UTF-16, PostgreSQL trên Ubuntu cần UTF-8.

```powershell
cd Backend

# Dump bên trong container Linux (đảm bảo UTF-8)
docker exec dailyacc247_postgres_dev pg_dump -U postgres -d dailyacc247 --no-owner --no-acl -f /tmp/dump.sql

# Copy file từ container ra Windows
docker cp dailyacc247_postgres_dev:/tmp/dump.sql backups\db_backup_local.sql
```

### Bước 2: Upload lên VPS
```powershell
scp backups\db_backup_local.sql dailyacc247@YOUR_VPS_IP:~/db_backup_local.sql
# Nhập mật khẩu SSH của VPS khi được hỏi
```

### Bước 3: Restore trên VPS (SSH vào VPS, chạy từng lệnh)
```bash
# 1. Tắt API trước (nhả kết nối DB, tránh lỗi "database is being accessed")
docker stop dailyacc247_api

# 2. Xóa DB cũ
docker exec -i dailyacc247_postgres psql -U postgres -c "DROP DATABASE IF EXISTS dailyacc247;"

# 3. Tạo DB mới
docker exec -i dailyacc247_postgres psql -U postgres -c "CREATE DATABASE dailyacc247;"

# 4. Import data
cat ~/db_backup_local.sql | docker exec -i dailyacc247_postgres psql -U postgres -d dailyacc247

# 5. Bật lại API
docker start dailyacc247_api
```

### Bước 4: Kiểm tra
```bash
# Xem API healthy
docker ps

# Kiểm tra data có đủ
docker exec -i dailyacc247_postgres psql -U postgres -d dailyacc247 -c "SELECT COUNT(*) FROM \"Product\";"
docker exec -i dailyacc247_postgres psql -U postgres -d dailyacc247 -c "SELECT COUNT(*) FROM \"User\";"
```

### ⚠️ Lỗi thường gặp

| Lỗi | Nguyên nhân | Cách fix |
|-----|-------------|----------|
| `database is being accessed by other users` | API đang kết nối DB | `docker stop dailyacc247_api` trước |
| `invalid byte sequence for encoding "UTF8": 0xff` | File dump bị encoding UTF-16 (PowerShell `>`) | Dump lại bằng `docker exec -f` + `docker cp` |
| `relation "Product" does not exist` | DB trống, import chưa chạy | Chạy lại lệnh import `cat ~/db_backup_local.sql | docker exec ...` |

---

## 📋 Tóm Tắt Scripts

| Script | Chức năng | Lệnh |
|--------|-----------|------|
| `backup.sh` | Backup local only | `./scripts/backup.sh` |
| `backup-r2.sh` | Backup local + upload R2 | `./scripts/backup-r2.sh` |
| `restore.sh` | Khôi phục từ backup | `./scripts/restore.sh <filename>` |

---

## ☁️ Thiết Lập Cloudflare R2 (Cloud Backup)

### Bước 1: Tạo R2 Bucket trên Cloudflare
1. Vào Cloudflare Dashboard → R2
2. Create bucket: `dailyacc247-backups`
3. Vào bucket → Settings → R2 API Tokens
4. Create API Token với permissions: `Object Read & Write`
5. Lưu lại:
   - Access Key ID
   - Secret Access Key
   - Endpoint URL (dạng `https://xxx.r2.cloudflarestorage.com`)

### Bước 2: Cài đặt rclone trên Ubuntu
```bash
# Cài rclone
sudo apt install rclone -y

# Cấu hình R2
rclone config
```

Làm theo hướng dẫn:
```
n) New remote
name> r2
Storage> s3
provider> Cloudflare
access_key_id> YOUR_ACCESS_KEY_ID
secret_access_key> YOUR_SECRET_ACCESS_KEY
endpoint> https://YOUR_ACCOUNT_ID.r2.cloudflarestorage.com
```

### Bước 3: Test kết nối
```bash
rclone lsd r2:
# Phải thấy bucket: dailyacc247-backups
```

---

## 🔧 Cài Đặt Ban Đầu (Chỉ 1 Lần)

### 1. Pull code mới nhất
```bash
cd ~/DailyAcc247_Backend
git pull origin main
```

### 2. Cấp quyền thực thi cho scripts
```bash
chmod +x scripts/backup.sh scripts/restore.sh
```

### 3. Tạo thư mục backup
```bash
mkdir -p /home/dailyacc247/backups
```

---

## 💾 Backup Thủ Công

### Chạy backup ngay lập tức
```bash
cd ~/DailyAcc247_Backend
./scripts/backup.sh
```

### Output mẫu:
```
Starting backup at Sun Feb  8 21:00:00 UTC 2026
Backup created: /home/dailyacc247/backups/db_backup_20260208_210000.sql.gz (Size: 2.5M)
Cleaned up backups older than 30 days

Current backups:
-rw-r--r-- 1 dailyacc247 dailyacc247 2.5M Feb  8 21:00 db_backup_20260208_210000.sql.gz

Backup completed successfully at Sun Feb  8 21:00:05 UTC 2026
```

### Xem danh sách backup hiện có
```bash
ls -lh /home/dailyacc247/backups/
```

---

## 🔄 Restore Database

### ⚠️ CẢNH BÁO: Restore sẽ XÓA SẠCH dữ liệu hiện tại!

### 1. Xem danh sách backup có sẵn
```bash
ls -lh /home/dailyacc247/backups/
```

### 2. Restore từ backup cụ thể
```bash
cd ~/DailyAcc247_Backend
./scripts/restore.sh db_backup_20260208_210000.sql.gz
```

### 3. Xác nhận restore
Script sẽ hỏi xác nhận, nhập `yes` để tiếp tục:
```
⚠️  WARNING: This will REPLACE ALL DATA in database 'dailyacc247'
Backup file: /home/dailyacc247/backups/db_backup_20260208_210000.sql.gz
Are you sure you want to continue? (yes/no): yes
```

### 4. Restart API sau khi restore
```bash
docker restart dailyacc247_api
```

---

## ☁️ Restore từ R2 Cloud

### Nếu backup chỉ có trên R2:
```bash
# Xem danh sách backup trên R2
rclone lsf r2:dailyacc247/backups/

# Download từ R2 về local
rclone copy r2:dailyacc247/backups/db_backup_xxx.sql.gz /home/dailyacc247/backups/

# Restore như bình thường
./scripts/restore.sh db_backup_xxx.sql.gz

# Restart API
docker restart dailyacc247_api
```

---

## ⏰ Auto Backup (Cron Job)

### Thiết lập backup tự động mỗi 2 tuần

### 1. Mở crontab editor
```bash
crontab -e
```

### 2. Thêm dòng sau vào cuối file
```bash
# Auto backup mỗi ngày 1 và 15 hàng tháng lúc 2h sáng
0 2 1,15 * * /home/dailyacc247/DailyAcc247_Backend/scripts/backup.sh >> /home/dailyacc247/backups/backup.log 2>&1
```

### 3. Lưu và thoát
- Nếu dùng nano: `Ctrl+X` → `Y` → `Enter`
- Nếu dùng vim: `Esc` → `:wq` → `Enter`

### 4. Xác nhận cron đã được thiết lập
```bash
crontab -l
```

### Các tùy chọn lịch backup khác

| Lịch | Cron Expression |
|------|-----------------|
| Mỗi ngày lúc 2h sáng | `0 2 * * *` |
| Mỗi tuần (Chủ nhật 2h sáng) | `0 2 * * 0` |
| Mỗi 2 tuần (ngày 1, 15) | `0 2 1,15 * *` |
| Mỗi tháng (ngày 1) | `0 2 1 * *` |

---

## 📊 Kiểm Tra Logs

### Xem log backup gần nhất
```bash
tail -50 /home/dailyacc247/backups/backup.log
```

### Xem realtime log
```bash
tail -f /home/dailyacc247/backups/backup.log
```

---

## 🗑️ Chính Sách Lưu Trữ

- **Retention:** Backup được giữ 30 ngày
- **Auto cleanup:** Backup cũ hơn 30 ngày tự động bị xóa
- **Định dạng file:** `db_backup_YYYYMMDD_HHMMSS.sql.gz` (nén gzip)

### Thay đổi thời gian lưu trữ
Sửa biến `RETENTION_DAYS` trong `scripts/backup.sh`:
```bash
RETENTION_DAYS=60  # Giữ 60 ngày thay vì 30
```

---

## 🚨 Xử Lý Sự Cố

### Backup thất bại
```bash
# Kiểm tra container postgres đang chạy
docker ps | grep postgres

# Xem logs container
docker logs dailyacc247_postgres --tail 50
```

### Restore thất bại
```bash
# Kiểm tra file backup có tồn tại
ls -lh /home/dailyacc247/backups/

# Kiểm tra file không bị corrupt
gunzip -t /home/dailyacc247/backups/db_backup_xxx.sql.gz
```

### Không đủ dung lượng
```bash
# Kiểm tra dung lượng disk
df -h

# Xóa backup cũ thủ công
rm /home/dailyacc247/backups/db_backup_20250101*.sql.gz
```

---

## 📋 Checklist Backup

- [ ] Scripts có quyền thực thi (`chmod +x`)
- [ ] Thư mục `/home/dailyacc247/backups/` tồn tại
- [ ] Cron job đã được thiết lập
- [ ] Test backup thủ công thành công
- [ ] Test restore thành công (trên môi trường test)

---

## 💡 Best Practices

1. **Test restore định kỳ:** Mỗi tháng test restore 1 lần để đảm bảo backup hoạt động
2. **Off-site backup:** Copy backup quan trọng sang cloud storage (Google Drive, S3)
3. **Backup trước update:** Luôn backup trước khi deploy code mới
4. **Monitor disk space:** Đảm bảo đủ dung lượng cho backup

---

## 🔗 Scripts Location

- **Backup script:** `~/DailyAcc247_Backend/scripts/backup.sh`
- **Restore script:** `~/DailyAcc247_Backend/scripts/restore.sh`
- **Backup files:** `/home/dailyacc247/backups/`
- **Backup logs:** `/home/dailyacc247/backups/backup.log`
