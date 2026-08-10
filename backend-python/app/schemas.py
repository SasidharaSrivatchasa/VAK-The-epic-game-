"""
Pydantic Schema Definitions for VAK API & WebSocket Contracts
Enforces 3-Language Framework Data Structures
"""
from typing import Optional, List
from pydantic import BaseModel, Field

class TriLingualText(BaseModel):
    ja: str = Field(..., description="Target language text (Japanese)")
    te: str = Field(..., description="Native language translation/hint (Telugu)")
    en: str = Field(..., description="System / UI navigation menu text (English)")
    ipa: Optional[str] = Field(None, description="International Phonetic Alphabet pronunciation guide")

class SpeechFrameRequest(BaseModel):
    event_type: str = Field("speech_input", description="Type of incoming WebSocket message frame")
    audio_base64: Optional[str] = Field(None, description="Raw PCM/WAV audio payload")
    transcript_ja: Optional[str] = Field(None, description="Client speech-to-text string in Japanese")
    target_phrase: Optional[str] = Field("ひかりをはなた", description="Expected Japanese incantation")

class AIDialogueResponse(BaseModel):
    event_type: str = Field("npc_speech_response", description="WebSocket response event type")
    npc_key: str = Field("shrine_guardian_kaito", description="NPC Identifier")
    npc_name_ja: str = Field("カイト", description="NPC Name in Japanese")
    npc_name_te: str = Field("కైటో", description="NPC Name in Telugu")
    dialogue: TriLingualText = Field(..., description="Tri-lingual response text")
    pronunciation_accuracy: float = Field(92.4, description="Speech accuracy score out of 100")
    mana_gained: int = Field(20, description="Runic Mana awarded")
    unlocked_rune: Optional[str] = Field("Rune of Dawn (覚醒のルーン)", description="Unlocked ancient rune")
    quest_status: str = Field("IN_PROGRESS", description="Current quest state")

class WorldInfoResponse(BaseModel):
    world_name: str = "VAK: The Shattered Tongue"
    active_region: str = "Shrine of Sol (ソルの神殿)"
    supported_languages: List[str] = ["EN", "TE", "JA"]
    current_quest: str = "Recite the Incantation of Dawn (「光を放て」)"
