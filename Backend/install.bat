@echo off
echo 🚀 Installing DailyAcc247 Backend dependencies...

REM Check if Docker is installed
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker is not installed. Please install Docker Desktop first.
    echo Download: https://www.docker.com/products/docker-desktop
    pause
    exit /b 1
)

REM Check if docker-compose is available
docker-compose --version >nul 2>&1
if %errorlevel% neq 0 (
    docker compose version >nul 2>&1
    if %errorlevel% neq 0 (
        echo ❌ Docker Compose is not available. Please install Docker Desktop.
        pause
        exit /b 1
    )
)

echo ✅ Docker is available

REM Clean npm cache
echo 🧹 Cleaning npm cache...
call npm cache clean --force

REM Install dependencies
echo 📦 Installing dependencies...
call npm install

REM Generate Prisma client
echo 🗄️ Generating Prisma client...
call npx prisma generate

echo ✅ Installation complete!
echo.
echo 📋 Next steps:
echo.
echo Option 1 - Full Docker (Recommended):
echo 1. Run: docker-setup.sh (Linux/Mac) or manual setup below
echo.
echo Option 2 - Manual Docker Setup:
echo 1. Run: docker-compose up -d postgres redis
echo 2. Run: cp .env.docker .env
echo 3. Run: npx prisma migrate dev
echo 4. Run: npm run db:test-seed
echo 5. Run: docker-compose up
echo.
echo 🌐 Test URLs:
echo - API: http://localhost:3001/api/v1
echo - Docs: http://localhost:3001/api/docs
echo - Test UI: Backend/test-ui.html
echo.
echo 🛑 Stop services: docker-compose down
echo 📊 View logs: docker-compose logs -f api

pause