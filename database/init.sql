-- VAK: Lingo Quest: The Shattered Tongue - Database Initialization Schema
-- Supports 3-Language Framework (EN: UI/System, TE: Native Companion, JA: Target Practice)

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    ui_language VARCHAR(10) DEFAULT 'EN',       -- English
    native_language VARCHAR(10) DEFAULT 'TE',   -- Telugu
    target_language VARCHAR(10) DEFAULT 'JA',   -- Japanese
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Language Progress & Fluency Metrics
CREATE TABLE IF NOT EXISTS language_progress (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    target_language VARCHAR(10) DEFAULT 'JA',
    fluency_score DOUBLE PRECISION DEFAULT 0.0,
    runes_unlocked INT DEFAULT 0,
    total_utterances INT DEFAULT 0,
    pronunciation_accuracy DOUBLE PRECISION DEFAULT 0.0,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- NPC Profiles & Personalities
CREATE TABLE IF NOT EXISTS npc_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    npc_key VARCHAR(50) UNIQUE NOT NULL,
    name_ja VARCHAR(100) NOT NULL,
    name_te VARCHAR(100) NOT NULL,
    name_en VARCHAR(100) NOT NULL,
    role VARCHAR(100) NOT NULL,
    system_prompt TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Dialogue Logs (Tri-Lingual Memory)
CREATE TABLE IF NOT EXISTS dialogue_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    npc_key VARCHAR(50) NOT NULL,
    speaker VARCHAR(20) NOT NULL, -- 'PLAYER' or 'NPC'
    content_ja TEXT NOT NULL,      -- Japanese target speech
    content_te TEXT,               -- Telugu companion translation / hint
    content_en TEXT,               -- English system / navigation menu text
    accuracy_score DOUBLE PRECISION,
    phonetics_ipa VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Quest States
CREATE TABLE IF NOT EXISTS quest_states (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    quest_key VARCHAR(100) NOT NULL,
    status VARCHAR(50) DEFAULT 'NOT_STARTED', -- NOT_STARTED, IN_PROGRESS, COMPLETED
    objective_en TEXT NOT NULL,
    objective_te TEXT NOT NULL,
    objective_ja TEXT NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, quest_key)
);

-- Seed Initial Mock Data
INSERT INTO users (id, username, email, ui_language, native_language, target_language)
VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'HeroPlayer', 'hero@vakgame.com', 'EN', 'TE', 'JA')
ON CONFLICT (username) DO NOTHING;

INSERT INTO language_progress (user_id, target_language, fluency_score, runes_unlocked, total_utterances, pronunciation_accuracy)
VALUES ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', 'JA', 42.5, 3, 12, 88.5)
ON CONFLICT DO NOTHING;

INSERT INTO npc_profiles (npc_key, name_ja, name_te, name_en, role, system_prompt)
VALUES (
    'shrine_guardian_kaito',
    'カイト (Kaito)',
    'కైటో (Kaito - సంరక్షకుడు)',
    'Kaito - Guardian of Sol',
    'Shrine Guardian',
    'You are Kaito, the ancient Shrine Guardian of Sol. You speak primarily in polite, heroic Japanese (日本語). When the player speaks in Japanese, evaluate their pronunciation and respond warmly. Provide Telugu hints for guidance.'
)
ON CONFLICT (npc_key) DO NOTHING;

INSERT INTO quest_states (user_id, quest_key, status, objective_en, objective_te, objective_ja)
VALUES (
    'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
    'quest_awaken_shrine',
    'IN_PROGRESS',
    'Recite the Rune Incantation "Hikari wo Hanate" to awaken the Shrine of Sol.',
    'సూర్య దేవాలయాన్ని మేల్కొలపడానికి "Hikari wo Hanate" (వెలుగును ప్రసరింపజేయి) అని జపించండి.',
    '「光を放て」と唱えて、ソルの神殿を目覚めさせよ。'
)
ON CONFLICT (user_id, quest_key) DO NOTHING;
