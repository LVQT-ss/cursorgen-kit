#!/bin/bash
# =====================================================
# DailyAcc247 - Database Backup to Cloudflare R2
# Schedule: crontab -e → 0 2 * * 0 /path/to/backup-to-r2.sh
# (Every Sunday at 2 AM)
# =====================================================

set -e

# ============ CONFIGURATION ============
CONTAINER_NAME="dailyacc247_postgres"
DB_NAME="dailyacc247"
DB_USER="postgres"
BACKUP_DIR="/tmp/dailyacc247-backups"
RETENTION_DAYS=30

# R2 Configuration (set these or use environment variables)
R2_ACCOUNT_ID="${R2_ACCOUNT_ID:-your-account-id}"
R2_ACCESS_KEY="${R2_ACCESS_KEY_ID:-your-access-key}"
R2_SECRET_KEY="${R2_SECRET_ACCESS_KEY:-your-secret-key}"
R2_BUCKET="${R2_BUCKET_NAME:-dailyacc247}"
R2_ENDPOINT="https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com"

# ============ FUNCTIONS ============
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1"
}

# ============ MAIN ============
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="db_backup_${DATE}.sql.gz"
BACKUP_PATH="${BACKUP_DIR}/${BACKUP_FILE}"

log "Starting database backup..."

# Create backup directory
mkdir -p "$BACKUP_DIR"

# 1. Create database dump with compression
log "Creating database dump..."
docker exec $CONTAINER_NAME pg_dump -U $DB_USER $DB_NAME | gzip > "$BACKUP_PATH"

if [ ! -f "$BACKUP_PATH" ]; then
    log "ERROR: Backup file not created!"
    exit 1
fi

SIZE=$(ls -lh "$BACKUP_PATH" | awk '{print $5}')
log "Backup created: $BACKUP_FILE (Size: $SIZE)"

# 2. Upload to R2 using AWS CLI (S3-compatible)
log "Uploading to Cloudflare R2..."

AWS_ACCESS_KEY_ID="$R2_ACCESS_KEY" \
AWS_SECRET_ACCESS_KEY="$R2_SECRET_KEY" \
aws s3 cp "$BACKUP_PATH" "s3://${R2_BUCKET}/backups/${BACKUP_FILE}" \
    --endpoint-url "$R2_ENDPOINT" \
    --quiet

if [ $? -eq 0 ]; then
    log "✅ Upload successful: backups/${BACKUP_FILE}"
else
    log "❌ Upload failed!"
    exit 1
fi

# 3. Clean up local file
rm -f "$BACKUP_PATH"
log "Local backup file removed"

# 4. Delete old backups from R2 (older than RETENTION_DAYS)
log "Cleaning old backups from R2..."
CUTOFF_DATE=$(date -d "-${RETENTION_DAYS} days" +%Y%m%d)

AWS_ACCESS_KEY_ID="$R2_ACCESS_KEY" \
AWS_SECRET_ACCESS_KEY="$R2_SECRET_KEY" \
aws s3 ls "s3://${R2_BUCKET}/backups/" \
    --endpoint-url "$R2_ENDPOINT" | while read -r line; do
    
    FILE_DATE=$(echo "$line" | awk '{print $4}' | grep -oP 'db_backup_\K\d{8}' || echo "")
    FILE_NAME=$(echo "$line" | awk '{print $4}')
    
    if [ -n "$FILE_DATE" ] && [ "$FILE_DATE" -lt "$CUTOFF_DATE" ]; then
        log "Deleting old backup: $FILE_NAME"
        AWS_ACCESS_KEY_ID="$R2_ACCESS_KEY" \
        AWS_SECRET_ACCESS_KEY="$R2_SECRET_KEY" \
        aws s3 rm "s3://${R2_BUCKET}/backups/${FILE_NAME}" \
            --endpoint-url "$R2_ENDPOINT" --quiet
    fi
done

log "✅ Backup completed successfully!"
log "Location: s3://${R2_BUCKET}/backups/${BACKUP_FILE}"
