"""
AI Companion VANI (వాణి) Engine
Dedicated 3D AI companion providing real-time voice advice, Telugu native guidance,
and story commentary during player voicecasting.
"""
from typing import Dict, Any

class VaniCompanionAgent:
    def __init__(self):
        self.name_te = "వాణి (VANI)"
        self.name_en = "VANI - Voice of Wisdom"
        self.personality = "Wise, encouraging, protective companion spirit from the ancient Telugu realm."

    def generate_guidance(self, accuracy_score: float, target_phrase: str, current_level: str) -> Dict[str, Any]:
        """
        Generates VANI's companion commentary in Telugu & English based on player speech accuracy.
        """
        if accuracy_score >= 85.0:
            te_speech = f"అద్భుతం! మీ స్వరంలో మంత్ర శక్తి వెలిగింది. '{target_phrase}' నిశితంగా పలికారు! (+25 మనా దక్కింది)."
            en_speech = f"Magnificent! Your voice resonated with pure runic power. Spell '{target_phrase}' cast perfectly!"
            emotion = "JOY"
            aura_hex = "#38bdf8" # Cyan glow
        elif accuracy_score >= 60.0:
            te_speech = f"మంచి ప్రయత్నం! ఇంకొంచెం స్పష్టంగా ధ్వనిని పలకండి: '{target_phrase}'. మీరు విజయం చేరువలో ఉన్నారు!"
            en_speech = f"Good effort! Focus slightly more on vowel clarity for '{target_phrase}'. You are close!"
            emotion = "ENCOURAGING"
            aura_hex = "#f6ad55" # Amber glow
        else:
            te_speech = f"భయపడకండి సాహసికుడా! 'Hikari wo Hanate' (హిక్కారి వో హనతే) అని మెల్లగా, ప్రశాంతంగా మళ్లీ జపించండి."
            en_speech = f"Do not lose heart, Traveler! Take a deep breath and softly recite '{target_phrase}' again."
            emotion = "COMFORTING"
            aura_hex = "#a855f7" # Purple aura

        return {
            "companion_name_te": self.name_te,
            "companion_name_en": self.name_en,
            "speech_te": te_speech,
            "speech_en": en_speech,
            "emotion": emotion,
            "aura_color": aura_hex,
            "companion_action": "CAST_SUPPORT_BUFF" if accuracy_score >= 85.0 else "IDLE_FLOAT"
        }

vani_companion_agent = VaniCompanionAgent()
