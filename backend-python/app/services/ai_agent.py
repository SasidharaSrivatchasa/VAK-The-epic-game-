"""
AI Agent Service: Handles LangChain multi-turn memory loops and generates tri-lingual responses.
"""
from app.schemas import TriLingualText, AIDialogueResponse
from app.services.speech_processor import speech_processor
from app.services.memory_service import memory_service

class AIAgentEngine:
    def process_player_input(
        self,
        session_id: str,
        transcript_ja: str,
        target_phrase: str = "ひかりをはなた"
    ) -> AIDialogueResponse:
        # Analyze speech performance
        analysis = speech_processor.analyze_utterance(transcript_ja, target_phrase)
        score = analysis["accuracy_score"]
        ipa = analysis["ipa_phonetics"]

        # Record player turn
        memory_service.add_dialogue_turn(
            session_id, "PLAYER", transcript_ja, "ప్లేయర్ ధ్వని మార్పిడి", "Player voice incantation"
        )

        # Generate response based on accuracy
        if score >= 80.0:
            npc_ja = "素晴らしい！光の言葉が神殿に響き渡りました。（素晴らしい！）"
            npc_te = "అద్భుతం! మీ జపంతో సూర్య గుడి శోభాయమానంగా వెలిగిపోయింది. (+20 మనా గ్రహించబడింది)."
            npc_en = "Awesome! The light incantation resonated with the shrine. (+20 Mana Gained)."
            mana = 25
            unlocked_rune = "Rune of Dawn (光のルーン)"
            quest_status = "COMPLETED"
        else:
            npc_ja = "もう一度お試しください。声に力を込めて「光を放て」と唱えるのです。"
            npc_te = "మరోసారి ప్రయత్నించండి. 'హిక్కారి వో హనతే' (Hikari wo Hanate) అని స్పష్టంగా పలకండి."
            npc_en = "Please try again. Focus your voice and recite 'Hikari wo Hanate'."
            mana = 5
            unlocked_rune = None
            quest_status = "IN_PROGRESS"

        dialogue_payload = TriLingualText(
            ja=npc_ja,
            te=npc_te,
            en=npc_en,
            ipa=ipa
        )

        # Record NPC turn in memory
        memory_service.add_dialogue_turn(
            session_id, "NPC", npc_ja, npc_te, npc_en
        )

        return AIDialogueResponse(
            event_type="npc_speech_response",
            npc_key="shrine_guardian_kaito",
            npc_name_ja="カイト (Kaito)",
            npc_name_te="కైటో (Kaito - సంరక్షకుడు)",
            dialogue=dialogue_payload,
            pronunciation_accuracy=score,
            mana_gained=mana,
            unlocked_rune=unlocked_rune,
            quest_status=quest_status
        )

ai_agent_engine = AIAgentEngine()
