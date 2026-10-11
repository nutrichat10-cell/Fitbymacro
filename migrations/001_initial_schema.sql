-- =============================================================================
-- Migration: 001_initial_schema.sql
-- Application: Fitbymacro
-- Target Database: PostgreSQL (Neon Serverless)
-- Description: Initial database schema defining users, nutrition profiles,
--              sessions, meals, food items, and multi-platform connections
--              (WhatsApp and Telegram).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. Table: users
-- Core user entity representing subscribers and trial participants.
-- Identifiers use textual format (e.g., usr_demo_01, usr_1728500000000)
-- to maintain full backwards and forward compatibility with the Express server.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    phone_number VARCHAR(32) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'trial',
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    trial_ends_at TIMESTAMPTZ NOT NULL,
    subscription_started_at TIMESTAMPTZ,
    
    -- Secure OTP storage: stores cryptographic hash rather than plaintext code
    otp_code_hash VARCHAR(255),
    otp_expires_at TIMESTAMPTZ,
    otp_attempts INT NOT NULL DEFAULT 0,
    
    -- Optional legacy/fast-lookup Telegram references preserved from existing code
    telegram_chat_id BIGINT,
    telegram_from_id BIGINT,
    telegram_username VARCHAR(255),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Constraints
    CONSTRAINT uq_users_phone_number UNIQUE (phone_number),
    CONSTRAINT chk_users_status CHECK (status IN ('trial', 'active', 'pending_payment', 'expired', 'canceled')),
    CONSTRAINT chk_users_otp_attempts CHECK (otp_attempts >= 0)
);

-- Note: phone_number index is created automatically by uq_users_phone_number UNIQUE constraint
CREATE INDEX IF NOT EXISTS idx_users_telegram_chat ON users(telegram_chat_id) WHERE telegram_chat_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);

-- -----------------------------------------------------------------------------
-- 2. Table: nutrition_profiles
-- Nutritional targets, biometric data, and onboarding parameters.
-- 1:1 relationship with the user.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS nutrition_profiles (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    
    -- Biometrics and onboarding inputs
    age INT,
    height_cm NUMERIC(5, 2),
    current_weight_kg NUMERIC(5, 2),
    sex VARCHAR(16),
    activity_level VARCHAR(32) NOT NULL,
    goal VARCHAR(32) NOT NULL,
    target_weight_kg NUMERIC(5, 2),
    progress_rate_kg_per_week NUMERIC(4, 2),
    goal_pace VARCHAR(64),
    
    -- Calculated daily targets
    target_calories INT NOT NULL,
    target_protein_g INT NOT NULL,
    target_carbs_g INT NOT NULL,
    target_fat_g INT NOT NULL,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Foreign keys and constraints
    CONSTRAINT fk_nutrition_profiles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_nutrition_profiles_user UNIQUE (user_id),
    CONSTRAINT chk_nutrition_profiles_age CHECK (age IS NULL OR (age >= 10 AND age <= 120)),
    CONSTRAINT chk_nutrition_profiles_height CHECK (height_cm IS NULL OR (height_cm >= 50 AND height_cm <= 260)),
    CONSTRAINT chk_nutrition_profiles_current_weight CHECK (current_weight_kg IS NULL OR (current_weight_kg >= 20 AND current_weight_kg <= 400)),
    CONSTRAINT chk_nutrition_profiles_target_weight CHECK (target_weight_kg IS NULL OR (target_weight_kg >= 20 AND target_weight_kg <= 400)),
    CONSTRAINT chk_nutrition_profiles_progress_rate CHECK (progress_rate_kg_per_week IS NULL OR progress_rate_kg_per_week >= 0),
    CONSTRAINT chk_nutrition_profiles_sex CHECK (sex IS NULL OR sex IN ('male', 'female', 'other')),
    CONSTRAINT chk_nutrition_profiles_activity CHECK (activity_level IN ('low', 'light', 'moderate', 'high', 'very_high', 'sedentary', 'lightly_active', 'active', 'very_active')),
    CONSTRAINT chk_nutrition_profiles_goal CHECK (goal IN ('weight_loss', 'muscle_gain', 'maintenance', 'lose_weight', 'build_muscle', 'maintain', 'organization')),
    CONSTRAINT chk_nutrition_profiles_calories CHECK (target_calories >= 500 AND target_calories <= 10000),
    CONSTRAINT chk_nutrition_profiles_protein CHECK (target_protein_g >= 10 AND target_protein_g <= 600),
    CONSTRAINT chk_nutrition_profiles_carbs CHECK (target_carbs_g >= 10 AND target_carbs_g <= 1200),
    CONSTRAINT chk_nutrition_profiles_fat CHECK (target_fat_g >= 5 AND target_fat_g <= 400)
);

-- Note: user_id index is created automatically by uq_nutrition_profiles_user UNIQUE constraint

-- -----------------------------------------------------------------------------
-- 3. Table: sessions
-- Authentication sessions for personal dashboard access.
-- Stores hashed authentication tokens to prevent raw credential exposure.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sessions (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Foreign keys and constraints
    CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT uq_sessions_token_hash UNIQUE (token_hash),
    CONSTRAINT chk_sessions_expiration CHECK (expires_at > created_at)
);

CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
-- Note: token_hash index is created automatically by uq_sessions_token_hash UNIQUE constraint
CREATE INDEX IF NOT EXISTS idx_sessions_active ON sessions(user_id, expires_at) WHERE revoked_at IS NULL;

-- -----------------------------------------------------------------------------
-- 4. Table: meals
-- Logged meals aggregated per user over time.
-- Daily nutrition totals are calculated dynamically from this table.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS meals (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    name VARCHAR(255) NOT NULL,
    meal_time TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    meal_type VARCHAR(32) NOT NULL,
    logged_via VARCHAR(32) NOT NULL,
    description TEXT,
    photo_url TEXT,
    idempotency_key VARCHAR(128),
    
    -- Macro & calorie aggregates for the meal
    calories INT NOT NULL DEFAULT 0,
    protein_g NUMERIC(6, 2) NOT NULL DEFAULT 0,
    carbs_g NUMERIC(6, 2) NOT NULL DEFAULT 0,
    fat_g NUMERIC(6, 2) NOT NULL DEFAULT 0,
    
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Foreign keys and constraints
    CONSTRAINT fk_meals_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_meals_type CHECK (meal_type IN ('breakfast', 'lunch', 'dinner', 'snack')),
    CONSTRAINT chk_meals_channel CHECK (logged_via IN ('whatsapp_photo', 'whatsapp_text', 'whatsapp_voice', 'telegram_photo', 'telegram_text', 'telegram_voice', 'web_manual', 'api')),
    CONSTRAINT chk_meals_calories CHECK (calories >= 0),
    CONSTRAINT chk_meals_protein CHECK (protein_g >= 0),
    CONSTRAINT chk_meals_carbs CHECK (carbs_g >= 0),
    CONSTRAINT chk_meals_fat CHECK (fat_g >= 0)
);

-- Crucial composite index for fast daily summary and historical range queries
CREATE INDEX IF NOT EXISTS idx_meals_user_time ON meals(user_id, meal_time DESC);
CREATE INDEX IF NOT EXISTS idx_meals_logged_via ON meals(logged_via);
-- Partial unique index to enforce idempotency and prevent duplicate meal logs (e.g. webhook retries)
CREATE UNIQUE INDEX IF NOT EXISTS idx_meals_user_idempotency ON meals(user_id, idempotency_key) WHERE idempotency_key IS NOT NULL;

-- -----------------------------------------------------------------------------
-- 5. Table: food_items
-- Granular ingredients / items recognized within an analyzed meal.
-- Includes AI detection and portion confidence scores.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS food_items (
    id VARCHAR(64) PRIMARY KEY,
    meal_id VARCHAR(64) NOT NULL,
    name VARCHAR(255) NOT NULL,
    portion_description VARCHAR(128),
    amount_grams NUMERIC(7, 2),
    
    calories INT NOT NULL DEFAULT 0,
    protein_g NUMERIC(6, 2) NOT NULL DEFAULT 0,
    carbs_g NUMERIC(6, 2) NOT NULL DEFAULT 0,
    fat_g NUMERIC(6, 2) NOT NULL DEFAULT 0,
    
    detection_confidence NUMERIC(4, 3),
    quantity_confidence NUMERIC(4, 3),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    -- Foreign keys and constraints
    CONSTRAINT fk_food_items_meal FOREIGN KEY (meal_id) REFERENCES meals(id) ON DELETE CASCADE,
    CONSTRAINT chk_food_items_amount CHECK (amount_grams IS NULL OR amount_grams >= 0),
    CONSTRAINT chk_food_items_calories CHECK (calories >= 0),
    CONSTRAINT chk_food_items_protein CHECK (protein_g >= 0),
    CONSTRAINT chk_food_items_carbs CHECK (carbs_g >= 0),
    CONSTRAINT chk_food_items_fat CHECK (fat_g >= 0),
    CONSTRAINT chk_food_items_det_conf CHECK (detection_confidence IS NULL OR (detection_confidence >= 0 AND detection_confidence <= 1)),
    CONSTRAINT chk_food_items_qty_conf CHECK (quantity_confidence IS NULL OR (quantity_confidence >= 0 AND quantity_confidence <= 1))
);

CREATE INDEX IF NOT EXISTS idx_food_items_meal ON food_items(meal_id);

-- -----------------------------------------------------------------------------
-- 6. Table: platform_connections
-- Manages external chat platform accounts (WhatsApp and Telegram) linked to a user.
-- Allows concurrent connection of both WhatsApp and Telegram to a single user,
-- with strict isolation preventing unauthorized cross-linking of external accounts.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS platform_connections (
    id VARCHAR(64) PRIMARY KEY,
    user_id VARCHAR(64) NOT NULL,
    
    -- Platform identifier: extensible for future messaging adapters
    platform VARCHAR(32) NOT NULL,
    
    -- External account identifier:
    --   - For WhatsApp: Normalized phone number / WhatsApp ID (e.g. '19863056931')
    --   - For Telegram: Telegram user ID / from.id (e.g. '123456789')
    external_account_id VARCHAR(128) NOT NULL,
    
    -- Platform-specific chat / channel identifier:
    --   - For Telegram: chat_id
    --   - For WhatsApp: wa_chat_id or phone number
    chat_id VARCHAR(128),
    
    -- Platform handle or display username (e.g. Telegram @username)
    username VARCHAR(255),
    display_name VARCHAR(255),
    
    status VARCHAR(32) NOT NULL DEFAULT 'active',
    connected_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_interaction_at TIMESTAMPTZ,

    -- Foreign keys and constraints
    CONSTRAINT fk_platform_connections_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_platform_connections_type CHECK (platform IN ('whatsapp', 'telegram')),
    CONSTRAINT chk_platform_connections_status CHECK (status IN ('active', 'disconnected', 'pending_verification', 'blocked')),
    
    -- Constraint: A user can link at most one account per platform type
    CONSTRAINT uq_platform_user_platform UNIQUE (user_id, platform),
    
    -- Constraint: An external account cannot be claimed by multiple users on the same platform
    CONSTRAINT uq_platform_account UNIQUE (platform, external_account_id)
);

CREATE INDEX IF NOT EXISTS idx_platform_conn_user ON platform_connections(user_id);
-- Note: (platform, external_account_id) index is created automatically by uq_platform_account UNIQUE constraint
CREATE INDEX IF NOT EXISTS idx_platform_conn_chat ON platform_connections(platform, chat_id) WHERE chat_id IS NOT NULL;
