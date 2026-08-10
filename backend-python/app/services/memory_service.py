"""
Memory Service: Manages Redis conversation caching and ChromaDB vector retrieval for NPC lore.
"""
from typing import List, Dict, Any
from app.config import settings

class MemoryService:
    def __init__(self):
        self.session_memory: Dict[str, List[Dict[str, Any]]] = {}

    def add_dialogue_turn(self, session_id: str, speaker: str, content_ja: str, content_te: str, content_en: str):
        if session_id not in self.session_memory:
            self.session_memory[session_id] = []
        self.session_memory[session_id].append({
            "speaker": speaker,
            "ja": content_ja,
            "te": content_te,
            "en": content_en
        })

    def get_history(self, session_id: str) -> List[Dict[str, Any]]:
        return self.session_memory.get(session_id, [])

    def search_vector_lore(self, query: str) -> List[str]:
        """Mock ChromaDB vector memory query for NPC grounding."""
        return [
            "Canon Lore: Monument of Sol responds to high-frequency Japanese speech.",
            "Telugu Hint: 'Hikari wo Hanate' అక్షరాలను స్పష్టంగా పలకండి."
        ]

memory_service = MemoryService()
