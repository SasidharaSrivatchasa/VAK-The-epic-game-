"""
WebSocket Router: Real-time speech streaming, multiplexed AI agent responses,
AI Companion VANI guidance, RL adaptive difficulty, and dynamic quest updates.
"""
import json
import logging
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.services.ai_agent import ai_agent_engine
from app.services.vani_companion import vani_companion_agent
from app.services.rl_adaptive_engine import rl_adaptive_engine
from app.services.dynamic_story_engine import dynamic_story_engine

logger = logging.getLogger("vak.websocket")
router = APIRouter()

# In-memory performance history per session
SESSION_HISTORIES = {}

@router.websocket("/v1/ws/speech-stream")
async def speech_stream_endpoint(websocket: WebSocket):
    await websocket.accept()
    session_id = str(id(websocket))
    SESSION_HISTORIES[session_id] = []
    logger.info(f"Client connected to VAK Speech & AI Core: {session_id}")

    # Generate initial dynamic quest & VANI welcome
    initial_rl = rl_adaptive_engine.evaluate_performance([], 75.0)
    initial_quest = dynamic_story_engine.generate_chapter_quest(initial_rl["current_tier"])
    initial_vani = vani_companion_agent.generate_guidance(80.0, "ひかりをはなた", initial_rl["current_tier"])

    welcome_payload = {
        "event_type": "session_init",
        "session_id": session_id,
        "message_en": "Connected to VAK AAA AI Core. Companion VANI is active.",
        "message_te": "వాణి (VANI) అనుసంధానించబడింది. మీ సాహసయాత్ర ప్రారంభమైంది!",
        "message_ja": "VAK AI コアおよびヴァニへようこそ。準備完了です。",
        "vani_guidance": initial_vani,
        "rl_state": initial_rl,
        "dynamic_quest": initial_quest
    }
    await websocket.send_text(json.dumps(welcome_payload))

    try:
        while True:
            raw_data = await websocket.receive_text()
            try:
                payload = json.loads(raw_data)
                event_type = payload.get("event_type", "speech_input")
                transcript_ja = payload.get("transcript_ja", "")
                target_phrase = payload.get("target_phrase", "ひかりをはなた")

                if event_type == "ping":
                    await websocket.send_text(json.dumps({"event_type": "pong"}))
                    continue

                # 1. AI NPC Agent Response
                response = ai_agent_engine.process_player_input(
                    session_id=session_id,
                    transcript_ja=transcript_ja,
                    target_phrase=target_phrase
                )

                # Record score in RL history
                SESSION_HISTORIES[session_id].append(response.pronunciation_accuracy)

                # 2. Reinforcement Learning Adaptive Difficulty Engine
                rl_eval = rl_adaptive_engine.evaluate_performance(
                    SESSION_HISTORIES[session_id][:-1],
                    response.pronunciation_accuracy
                )

                # 3. AI Companion VANI Guidance
                vani_data = vani_companion_agent.generate_guidance(
                    response.pronunciation_accuracy,
                    target_phrase,
                    rl_eval["current_tier"]
                )

                # 4. Dynamic Quest Update
                quest_data = dynamic_story_engine.generate_chapter_quest(rl_eval["current_tier"])

                # Combine into unified AAA response frame
                response_dict = response.model_dump()
                response_dict["vani_guidance"] = vani_data
                response_dict["rl_state"] = rl_eval
                response_dict["dynamic_quest"] = quest_data

                await websocket.send_text(json.dumps(response_dict))

            except json.JSONDecodeError:
                await websocket.send_text(json.dumps({
                    "event_type": "error",
                    "error_en": "Invalid JSON frame received."
                }))

    except WebSocketDisconnect:
        SESSION_HISTORIES.pop(session_id, None)
        logger.info(f"Client disconnected from session: {session_id}")
