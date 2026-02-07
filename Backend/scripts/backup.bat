@echo off
REM =============================================
REM DailyAcc247 Database Backup Script (Windows)
REM Schedule via Task Scheduler weekly
REM =============================================

SET BACKUP_DIR=C:\Backups\DailyAcc247
SET DATE=%date:~10,4%%date:~4,2%%date:~7,2%_%time:~0,2%%time:~3,2%%time:~6,2%
SET DATE=%DATE: =0%
SET CONTAINER_NAME=dailyacc247_postgres
SET DB_NAME=dailyacc247
SET DB_USER=postgres

REM Create backup directory
if not exist "%BACKUP_DIR%" mkdir "%BACKUP_DIR%"

SET BACKUP_FILE=%BACKUP_DIR%\db_backup_%DATE%.sql

echo Starting backup at %date% %time%

REM Create backup
docker exec %CONTAINER_NAME% pg_dump -U %DB_USER% %DB_NAME% > "%BACKUP_FILE%"

REM Compress (using powershell)
powershell Compress-Archive -Path "%BACKUP_FILE%" -DestinationPath "%BACKUP_FILE%.zip" -Force
del "%BACKUP_FILE%"

echo Backup created: %BACKUP_FILE%.zip

REM Delete backups older than 30 days
forfiles /p "%BACKUP_DIR%" /m "db_backup_*.zip" /d -30 /c "cmd /c del @path" 2>nul

echo Backup completed at %date% %time%
pause
