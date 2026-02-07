#!/bin/bash
# =============================================
# DailyAcc247 Database Backup Script
# Run via cron: 0 2 * * 0 /path/to/backup.sh
# (Every Sunday at 2 AM)
# =============================================

set -e

# Configuration
BACKUP_DIR="/backups/dailyacc247"
RETENTION_DAYS=30
DATE=$(date +%Y%m%d_%H%M%S)
CONTAINER_NAME="dailyacc247_postgres"
DB_NAME="dailyacc247"
DB_USER="${DB_USER:-postgres}"

# Create backup directory
mkdir -p "$BACKUP_DIR"

# Backup filename
BACKUP_FILE="$BACKUP_DIR/db_backup_$DATE.sql.gz"

echo "Starting backup at $(date)"

# Create backup with compression
docker exec $CONTAINER_NAME pg_dump -U $DB_USER $DB_NAME | gzip > "$BACKUP_FILE"

# Get file size
SIZE=$(ls -lh "$BACKUP_FILE" | awk '{print $5}')
echo "Backup created: $BACKUP_FILE (Size: $SIZE)"

# Delete old backups (older than RETENTION_DAYS)
find "$BACKUP_DIR" -name "db_backup_*.sql.gz" -mtime +$RETENTION_DAYS -delete
echo "Cleaned up backups older than $RETENTION_DAYS days"

# List current backups
echo ""
echo "Current backups:"
ls -lh "$BACKUP_DIR"

echo ""
echo "Backup completed successfully at $(date)"
