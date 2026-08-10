"""
VAK Vector Memory Initialization Script (ChromaDB)
Establishes NPC vector memory collections with tri-lingual canon knowledge.
"""
import os
import chromadb
from chromadb.config import Settings

CHROMADB_HOST = os.getenv("CHROMADB_HOST", "localhost")
CHROMADB_PORT = int(os.getenv("CHROMADB_PORT", "8001"))

def init_chroma():
    print(f"Connecting to ChromaDB at {CHROMADB_HOST}:{CHROMADB_PORT}...")
    client = chromadb.HttpClient(host=CHROMADB_HOST, port=CHROMADB_PORT)
    
    collection_name = "vak_npc_memories"
    collection = client.get_or_create_collection(
        name=collection_name,
        metadata={"description": "VAK NPC vector memory and world canon lore"}
    )
    
    # Canon Lore Embeddings (Japanese Target, Telugu Native, English System)
    documents = [
        "Shrine of Sol (ソルの神殿): The ancient monument activated by reciting 'Hikari wo Hanate' (光を放て - Light release).",
        "Rune of Awakening (覚醒のルーン): Grants the player +20 Mana and unlocks high-tier Japanese elemental spells.",
        "Guardian Kaito (守護者カイト): Protector of the Shattered Tongue. Speaks Japanese with high honorifics.",
        "Telugu Companion Note: సూర్య గుడి వద్ద 'హిక్కారి వో హనతే' (Hikari wo Hanate) అని ధ్వని స్పష్టంగా పలకాలి."
    ]
    
    metadatas = [
        {"category": "monument", "target_lang": "JA", "native_lang": "TE"},
        {"category": "rune", "target_lang": "JA", "native_lang": "TE"},
        {"category": "npc_lore", "target_lang": "JA", "native_lang": "TE"},
        {"category": "companion_hint", "target_lang": "JA", "native_lang": "TE"}
    ]
    
    ids = ["lore_shrine_01", "lore_rune_01", "lore_kaito_01", "hint_te_01"]
    
    collection.upsert(
        documents=documents,
        metadatas=metadatas,
        ids=ids
    )
    print(f"Successfully initialized ChromaDB collection '{collection_name}' with {len(ids)} canon items.")

if __name__ == "__main__":
    init_chroma()
