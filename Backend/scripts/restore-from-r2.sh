#!/bin/bash
# =====================================================
# DailyAcc247 - Restore Database from R2 Backup
# Usage: ./restore-from-r2.sh [backup_filename]
# Example: ./restore-from-r2.sh db_backup_20260207_020000.sql.gz
# =====================================================

set -e

# ============ CONFIGURATION ============
CONTAINER_NAME="dailyacc247_postgres"
DB_NAME="dailyacc247"
DB_USER="postgres"
RESTORE_DIR="/tmp/dailyacc247-restore"

# R2 Configuration
R2_ACCOUNT_ID="${R2_ACCOUNT_ID:-your-account-id}"
R2_ACCESS_KEY="${R2_ACCESS_KEY_ID:-your-access-key}"
R2_SECRET_KEY="${R2_SECRET_ACCESS_KEY:-your-secret-key}"
R2_BUCKET="${R2_BUCKET_NAME:-dailyacc247}"
R2_ENDPOINT="https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com"

# ============ FUNCTIONS ============
log() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1"
}

list_backups() {
    log "Available backups in R2:"
    AWS_ACCESS_KEY_ID="$R2_ACCESS_KEY" \
    AWS_SECRET_ACCESS_KEY="$R2_SECRET_KEY" \
    aws s3 ls "s3://${R2_BUCKET}/backups/" \
        --endpoint-url "$R2_ENDPOINT" | tail -10
}

# ============ MAIN ============
BACKUP_FILE="$1"

if [ -z "$BACKUP_FILE" ]; then
    echo "Usage: $0 <backup_filename>"
    echo ""
    list_backups
    echo ""
    echo "Example: $0 db_backup_20260207_020000.sql.gz"
    exit 1
fi

log "Starting database restore..."

# Create restore directory
mkdir -p "$RESTORE_DIR"
RESTORE_PATH="${RESTORE_DIR}/${BACKUP_FILE}"

# 1. Download from R2
log "Downloading backup from R2..."
AWS_ACCESS_KEY_ID="$R2_ACCESS_KEY" \
AWS_SECRET_ACCESS_KEY="$R2_SECRET_KEY" \
aws s3 cp "s3://${R2_BUCKET}/backups/${BACKUP_FILE}" "$RESTORE_PATH" \
    --endpoint-url "$R2_ENDPOINT"

if [ ! -f "$RESTORE_PATH" ]; then
    log "ERROR: Failed to download backup!"
    exit 1
fi

log "Download complete: $(ls -lh $RESTORE_PATH | awk '{print $5}')"

# 2. Confirm restore
echo ""
echo "⚠️  WARNING: This will OVERWRITE the current database!"
echo "Database: $DB_NAME"
echo "Backup file: $BACKUP_FILE"
echo ""
read -p "Are you sure you want to continue? (yes/no): " CONFIRM

if [ "$CONFIRM" != "yes" ]; then
    log "Restore cancelled."
    rm -f "$RESTORE_PATH"
    exit 0
fi

# 3. Stop application (optional - comment out if not needed)
# log "Stopping application..."
# docker-compose stop api

# 4. Restore database
log "Restoring database..."
gunzip -c "$RESTORE_PATH" | docker exec -i $CONTAINER_NAME psql -U $DB_USER -d $DB_NAME

if [ $? -eq 0 ]; then
    log "✅ Database restored successfully!"
else
    log "❌ Restore failed!"
    exit 1
fi

# 5. Cleanup
rm -f "$RESTORE_PATH"

# 6. Restart application (optional)
# log "Restarting application..."
# docker-compose start api

log "✅ Restore completed!"
