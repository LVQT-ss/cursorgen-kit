#!/bin/bash
# =============================================
# DailyAcc247 Backup to Cloudflare R2 Script
# Requires: rclone configured with R2
# =============================================

set -e

# Configuration
BACKUP_DIR="/home/dailyacc247/backups"
CONTAINER_NAME="dailyacc247_postgres"
DB_NAME="dailyacc247"
DB_USER="${DB_USER:-postgres}"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="db_backup_$DATE.sql.gz"
RETENTION_DAYS=30

# R2 Configuration (set via environment or edit here)
R2_REMOTE="r2"  # rclone remote name
R2_BUCKET="dailyacc247"
R2_FOLDER="backups"  # Folder inside bucket

# Create backup directory
mkdir -p "$BACKUP_DIR"

echo "🔄 Starting backup at $(date)"

# Step 1: Create local backup
echo "📦 Creating database backup..."
docker exec $CONTAINER_NAME pg_dump -U $DB_USER $DB_NAME | gzip > "$BACKUP_DIR/$BACKUP_FILE"

SIZE=$(ls -lh "$BACKUP_DIR/$BACKUP_FILE" | awk '{print $5}')
echo "✅ Local backup created: $BACKUP_FILE (Size: $SIZE)"

# Step 2: Upload to R2
echo "☁️  Uploading to Cloudflare R2..."
if command -v rclone &> /dev/null; then
    rclone copy "$BACKUP_DIR/$BACKUP_FILE" "$R2_REMOTE:$R2_BUCKET/$R2_FOLDER/" --progress
    echo "✅ Uploaded to R2: $R2_BUCKET/$R2_FOLDER/$BACKUP_FILE"
else
    echo "⚠️  rclone not installed. Skipping R2 upload."
    echo "   Install: sudo apt install rclone && rclone config"
fi

# Step 3: Cleanup old local backups
find "$BACKUP_DIR" -name "db_backup_*.sql.gz" -mtime +$RETENTION_DAYS -delete
echo "🧹 Cleaned up local backups older than $RETENTION_DAYS days"

# Step 4: Cleanup old R2 backups (keep last 10)
if command -v rclone &> /dev/null; then
    echo "🧹 Cleaning old R2 backups (keeping last 10)..."
    rclone lsf "$R2_REMOTE:$R2_BUCKET/$R2_FOLDER/" --files-only | sort -r | tail -n +11 | while read file; do
        rclone delete "$R2_REMOTE:$R2_BUCKET/$R2_FOLDER/$file"
        echo "   Deleted from R2: $file"
    done
fi

echo ""
echo "✅ Backup completed successfully at $(date)"
echo "📍 Local: $BACKUP_DIR/$BACKUP_FILE"
echo "☁️  R2: $R2_BUCKET/$R2_FOLDER/$BACKUP_FILE"
