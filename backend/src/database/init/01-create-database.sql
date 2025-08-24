-- Database initialization script for Construkto
-- This script runs when the PostgreSQL container starts for the first time

-- Set locale and encoding
SET client_encoding TO 'UTF8';
SET standard_conforming_strings TO on;

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "btree_gin";

-- Create database user and permissions
DO
$do$
BEGIN
    IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'construkto_api') THEN
        CREATE ROLE construkto_api WITH LOGIN PASSWORD 'api_user_password';
    END IF;
END
$do$;

-- Grant permissions
GRANT CONNECT ON DATABASE construkto TO construkto_api;
GRANT USAGE ON SCHEMA public TO construkto_api;
GRANT CREATE ON SCHEMA public TO construkto_api;

-- Create schema for application data
CREATE SCHEMA IF NOT EXISTS app AUTHORIZATION construkto_user;

-- Grant permissions on app schema
GRANT ALL PRIVILEGES ON SCHEMA app TO construkto_user;
GRANT USAGE ON SCHEMA app TO construkto_api;

-- Set default privileges
ALTER DEFAULT PRIVILEGES IN SCHEMA app GRANT ALL ON TABLES TO construkto_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA app GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO construkto_api;
ALTER DEFAULT PRIVILEGES IN SCHEMA app GRANT ALL ON SEQUENCES TO construkto_user;
ALTER DEFAULT PRIVILEGES IN SCHEMA app GRANT USAGE ON SEQUENCES TO construkto_api;