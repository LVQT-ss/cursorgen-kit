-- Initialize DailyAcc247 database
-- This file runs when PostgreSQL container starts

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Set timezone
SET timezone = 'Asia/Ho_Chi_Minh';

-- Create database if it doesn't exist (this is handled by POSTGRES_DB env var)
-- The database is already created by Docker environment variables