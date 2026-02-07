@echo off
REM =====================================================
REM DailyAcc247 - Database Backup to Cloudflare R2
REM Schedule via Task Scheduler (Weekly, Sunday 2 AM)
REM =====================================================

setlocal enabledelayedexpansion

REM ============ CONFIGURATION ============
SET CONTAINER_NAME=dailyacc247_postgres
SET DB_NAME=dailyacc247
SET DB_USER=postgres
SET BACKUP_DIR=C:\Backups\DailyAcc247
SET R2_BUCKET=dailyacc247

REM Get date/time for filename
for /f "tokens=2 delims==" %%I in ('wmic os get localdatetime /value') do set datetime=%%I
SET DATE=%datetime:~0,8%_%datetime:~8,6%
SET BACKUP_FILE=db_backup_%DATE%.sql

echo [%date% %time%] Starting database backup...

REM Create backup directory
if not exist "%BACKUP_DIR%" mkdir "%BACKUP_DIR%"

REM 1. Create database dump
echo [%date% %time%] Creating database dump...
docker exec %CONTAINER_NAME% pg_dump -U %DB_USER% %DB_NAME% > "%BACKUP_DIR%\%BACKUP_FILE%"

if not exist "%BACKUP_DIR%\%BACKUP_FILE%" (
    echo [%date% %time%] ERROR: Backup file not created!
    exit /b 1
)

REM 2. Compress using PowerShell
echo [%date% %time%] Compressing backup...
powershell -Command "Compress-Archive -Path '%BACKUP_DIR%\%BACKUP_FILE%' -DestinationPath '%BACKUP_DIR%\%BACKUP_FILE%.zip' -Force"
del "%BACKUP_DIR%\%BACKUP_FILE%"

REM 3. Upload to R2 using AWS CLI
echo [%date% %time%] Uploading to Cloudflare R2...
aws s3 cp "%BACKUP_DIR%\%BACKUP_FILE%.zip" "s3://%R2_BUCKET%/backups/%BACKUP_FILE%.zip" --endpoint-url "https://%R2_ACCOUNT_ID%.r2.cloudflarestorage.com"

if %ERRORLEVEL% EQU 0 (
    echo [%date% %time%] Upload successful: backups/%BACKUP_FILE%.zip
    del "%BACKUP_DIR%\%BACKUP_FILE%.zip"
) else (
    echo [%date% %time%] Upload failed! Keeping local backup.
)

REM 4. Delete local backups older than 7 days
echo [%date% %time%] Cleaning old local backups...
forfiles /p "%BACKUP_DIR%" /m "*.zip" /d -7 /c "cmd /c del @path" 2>nul

echo [%date% %time%] Backup completed!
echo Location: s3://%R2_BUCKET%/backups/%BACKUP_FILE%.zip

pause
