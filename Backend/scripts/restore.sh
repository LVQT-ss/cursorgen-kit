#!/bin/bash
# =============================================
# DailyAcc247 Database Restore Script
# Usage: ./restore.sh backup_20250208_120000.sql.gz
# =============================================

set -e

# Configuration
BACKUP_DIR="/home/dailyacc247/backups"
CONTAINER_NAME="dailyacc247_postgres"
DB_NAME="dailyacc247"
DB_USER="${DB_USER:-postgres}"

# Check if backup file provided
if [ -z "$1" ]; then
    echo "❌ Usage: ./restore.sh <backup_filename>"
    echo ""
    echo "Available backups:"
    ls -lh "$BACKUP_DIR"/*.sql.gz 2>/dev/null || echo "No backups found in $BACKUP_DIR"
    exit 1
fi

BACKUP_FILE="$BACKUP_DIR/$1"

# Check if file exists
if [ ! -f "$BACKUP_FILE" ]; then
    echo "❌ Backup file not found: $BACKUP_FILE"
    exit 1
fi

echo "⚠️  WARNING: This will REPLACE ALL DATA in database '$DB_NAME'"
echo "Backup file: $BACKUP_FILE"
read -p "Are you sure you want to continue? (yes/no): " confirm

if [ "$confirm" != "yes" ]; then
    echo "Restore cancelled."
    exit 0
fi

echo "🔄 Starting restore at $(date)"

# Drop and recreate database
echo "Dropping existing database..."
docker exec $CONTAINER_NAME psql -U $DB_USER -c "DROP DATABASE IF EXISTS $DB_NAME;"
docker exec $CONTAINER_NAME psql -U $DB_USER -c "CREATE DATABASE $DB_NAME;"

# Restore from backup
echo "Restoring from backup..."
gunzip -c "$BACKUP_FILE" | docker exec -i $CONTAINER_NAME psql -U $DB_USER -d $DB_NAME

echo "✅ Database restored successfully at $(date)"
echo ""
echo "⚠️  Don't forget to restart the API container:"
echo "docker restart dailyacc247_api"
