# VAK: Lingo Quest (The Shattered Tongue)

[![FastAPI](https://img.shields.io/badge/FastAPI-0.110.0-009688.svg?style=flat&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Unity 6](https://img.shields.io/badge/Unity_6-2023.3+-000000.svg?style=flat&logo=unity)](https://unity.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1.svg?style=flat&logo=postgresql)](https://www.postgresql.org/)
[![ChromaDB](https://img.shields.io/badge/ChromaDB-Vector_DB-FF6F61.svg?style=flat)](https://www.trychroma.com/)

**VAK (Lingo Quest: The Shattered Tongue)** is a high-production, voice-first, AI-native 3D Isekai Educational RPG where players master real-world foreign languages through voicecasting incantations and interactive 3D gameplay.

---

## Architecture Overview

```
                      +---------------------------------------+
                      |         Unity 6 3D Client             |
                      |  - CutsceneManager (Video Cutscene)   |
                      |  - UIManager (3-Language Framework)   |
                      |  - WebSocketClient (C# Network Layer) |
                      +-------------------+-------------------+
                                          |
                               WebSocket (ws://localhost:8000/v1/ws/speech-stream)
                                          |
                      +-------------------v-------------------+
                      |      Python FastAPI Backend Engine    |
                      |  - WebSocket Speech Router            |
                      |  - SpeechProcessor (IPA & Fluency)   |
                      |  - AIAgentEngine (LangChain Loop)     |
                      +---------+-----------------+-----------+
                                |                 |
            +-------------------v---+         +---v-------------------+
            | PostgreSQL 15         |         | ChromaDB              |
            | User Progress & Quests|         | NPC Vector Memories   |
            +-----------------------+         +-----------------------+
```

---

## The 3-Language Framework

| Language | Role | Description |
| :--- | :--- | :--- |
| **English (`EN`)** | **System & UI** | Navigation menus, system status alerts, HUD stats, and core quest logs. |
| **Telugu (`TE`)** | **Native Companion** | Native language companion explanations, grammar hints, and contextual assistance. |
| **Japanese (`JA`)** | **Target Learning** | Primary target language for foreign dialogue, voicecasting incantations, and NPC interaction. |

---

## Directory Layout

- **`/unity-client`**: Unity 6 C# scripts for WebSocket networking, VideoPlayer cutscenes, and 3D UI overlays.
- **`/backend-python`**: FastAPI backend server with real-time speech processing, AI agent streaming, and LangChain memory loops.
- **`/database`**: PostgreSQL database initialization schemas (`init.sql`) and ChromaDB vector setup (`chroma_setup.py`).
- **`docker-compose.yml`**: Docker orchestration for FastAPI backend, PostgreSQL 15, Redis, and ChromaDB.

---

## Quickstart Guide

### 1. Docker Environment (Recommended)

To launch the full backend stack (FastAPI + PostgreSQL + Redis + ChromaDB) with one command:

```bash
# From repository root
docker-compose up --build
```

- **FastAPI API Server**: `http://localhost:8000`
- **Interactive OpenAPI Docs**: `http://localhost:8000/docs`
- **Health Check**: `http://localhost:8000/health`
- **WebSocket Speech Endpoint**: `ws://localhost:8000/v1/ws/speech-stream`
- **PostgreSQL**: `localhost:5432` (`db: vak_db`, `user: vak_user`)
- **ChromaDB**: `localhost:8001`

---

### 2. Manual Local Development

#### Python Backend:
```bash
cd backend-python
python -m venv venv
# On Windows:
venv\Scripts\activate
# On Linux/macOS:
source venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

#### ChromaDB Setup:
```bash
python database/chroma_setup.py
```

#### Unity 6 Client:
1. Open **Unity Hub** and click **Add**.
2. Select the `unity-client` directory.
3. Open `Assets/Scenes/MainScene.unity`.
4. Attach `WebSocketClient.cs`, `CutsceneManager.cs`, and `UIManager.cs` to your scene manager GameObject.
5. Press **Play** in Unity to launch the cutscene and test real-time Japanese voicecasting.

---

## Verification & API Contract

### Health Check Endpoint
```bash
curl http://localhost:8000/health
```
```json
{
  "status": "ok",
  "service": "VAK: Lingo Quest - Shattered Tongue API",
  "languages": {
    "ui": "EN",
    "native": "TE",
    "target": "JA"
  }
}
```

### WebSocket Frame Specification (`/v1/ws/speech-stream`)

#### Client Input Frame:
```json
{
  "event_type": "speech_input",
  "transcript_ja": "ひかりをはなた",
  "target_phrase": "ひかりをはなた"
}
```

#### Backend Response Frame:
```json
{
  "event_type": "npc_speech_response",
  "npc_key": "shrine_guardian_kaito",
  "npc_name_ja": "カイト (Kaito)",
  "npc_name_te": "కైటో (Kaito - సంరక్షకుడు)",
  "dialogue": {
    "ja": "素晴らしい！光の言葉が神殿に響き渡りました。",
    "te": "అద్భుతం! మీ జపంతో సూర్య గుడి శోభాయమానంగా వెలిగిపోయింది.",
    "en": "Awesome! The light incantation resonated with the shrine.",
    "ipa": "[çikaɾi ɰo hanate]"
  },
  "pronunciation_accuracy": 92.4,
  "mana_gained": 25,
  "unlocked_rune": "Rune of Dawn (光のルーン)",
  "quest_status": "COMPLETED"
}
```
