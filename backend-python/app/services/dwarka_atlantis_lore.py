"""
Dwarka vs. Atlantis Cosmic Lore & Dynamic AI Dialogue Engine
Houses lore models for the 5 Elders, Narayani Sena, Shadow Ruler, and Poneglyph decryptions.
"""
from typing import Dict, Any, List

class DwarkaAtlantisLoreEngine:
    def __init__(self):
        self.five_elders = {
            "matter": {"name": "Elder of Matter (పదార్థ అధిపతి)", "domain": "Physical Law & Narayani Armor", "color": "#eab308"},
            "void": {"name": "Elder of Void (శూన్య అధిపతి)", "domain": "Spatial Rifts & Oblivion Spells", "color": "#8b5cf6"},
            "time": {"name": "Elder of Time (కాల అధిపతి)", "domain": "Temporal Shifts & Chrono Relics", "color": "#3b82f6"},
            "energy": {"name": "Elder of Energy (శక్తి అధిపతి)", "domain": "Solar Radiation & Plasma Sound", "color": "#ef4444"},
            "law": {"name": "Elder of Law (ధర్మ అధిపతి)", "domain": "Cosmic Suppression & Poneglyph Seals", "color": "#10b981"}
        }

        self.shadow_ruler_lore = {
            "title": "The Exiled Sovereign of the Shadow Realm",
            "three_wishes": [
                "1. The Unbreakable Obsidian Shroud (Immunity to the 5 Elders' primary spells)",
                "2. The Spatial Rift Horizon (Ability to tear dimensional gates across Dwarka and Atlantis)",
                "3. The Primordial Echo (Awakening the true forgotten resonance of Vak)"
            ],
            "curse": "Imprisoned in the isolated obsidian island, unable to traverse beyond the sound barrier without Poneglyph unsealing."
        }

    def generate_elder_decree(self, heat_level: int) -> Dict[str, Any]:
        """
        Generates dynamic alert dialogue from the 5 Elders based on player heat level.
        """
        if heat_level >= 4:
            return {
                "elder_speaker": "Elder of Law & Void (ధర్మ & శూన్య అధిపతులు)",
                "speech_te": "హెచ్చరిక! నారాయణ సేన మరియు 5గురు పెద్దల సంపూర్ణ సైన్యం అప్రమత్తమైంది. ప్రాచీన ధ్వనిని దుర్వినియోగం చేయవద్దు!",
                "speech_en": "CRITICAL THREAT! The Narayani Sena Vanguard and the 5 Elders have deployed cosmic inquisitors!",
                "threat_rank": "S-CLASS_WANTED"
            }
        elif heat_level >= 2:
            return {
                "elder_speaker": "Elder of Matter (పదార్థ అధిపతి)",
                "speech_te": "ద్వారక రక్షణ వలయం ఉల్లంఘించబడింది. నారాయణ సేన కాపలాదారులు మిమ్మల్ని గమనిస్తున్నారు.",
                "speech_en": "Dwarka defense perimeter breached. Narayani Sena patrol is tracking your sound resonance.",
                "threat_rank": "ALERT"
            }
        else:
            return {
                "elder_speaker": "Elder of Time (కాల అధిపతి)",
                "speech_te": "కాల చక్రం తిరుగుతోంది. శిలాశాసనాలు మరియు ప్రాచీన శబ్దాలను అన్వేషించండి.",
                "speech_en": "The wheel of time turns. Decrypt the Poneglyphs and unlock the primordial tongue.",
                "threat_rank": "PEACEFUL"
            }

dwarka_atlantis_lore_engine = DwarkaAtlantisLoreEngine()
