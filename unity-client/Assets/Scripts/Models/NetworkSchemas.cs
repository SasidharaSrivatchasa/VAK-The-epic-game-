using System;
using UnityEngine;

namespace VAK.Models
{
    [Serializable]
    public class TriLingualText
    {
        public string ja; // Target Language (Japanese)
        public string te; // Native Language (Telugu)
        public string en; // System UI (English)
        public string ipa; // Phonetic guide
    }

    [Serializable]
    public class VaniGuidanceData
    {
        public string companion_name_te;
        public string companion_name_en;
        public string speech_te;
        public string speech_en;
        public string emotion;
        public string aura_color;
        public string companion_action;
    }

    [Serializable]
    public class RLStateData
    {
        public string current_tier; // NOVICE, APPRENTICE, ADEPT, ARCHMAGE
        public float reward_multiplier;
        public float enemy_hp_multiplier;
        public string incantation_complexity;
        public int performance_streak;
        public float trailing_accuracy_avg;
    }

    [Serializable]
    public class DynamicQuestData
    {
        public string chapter_title;
        public string theme_name;
        public string environment_style;
        public string objective_en;
        public string objective_te;
        public string target_incantation_ja;
        public string reward_skin;
    }

    [Serializable]
    public class SpeechFrameRequest
    {
        public string event_type = "speech_input";
        public string transcript_ja;
        public string target_phrase = "ひかりをはなた";
    }

    [Serializable]
    public class AIDialogueResponse
    {
        public string event_type;
        public string npc_key;
        public string npc_name_ja;
        public string npc_name_te;
        public TriLingualText dialogue;
        public float pronunciation_accuracy;
        public int mana_gained;
        public string unlocked_rune;
        public string quest_status;
        public VaniGuidanceData vani_guidance;
        public RLStateData rl_state;
        public DynamicQuestData dynamic_quest;
    }

    [Serializable]
    public class SessionInitEvent
    {
        public string event_type;
        public string session_id;
        public string message_en;
        public string message_te;
        public string message_ja;
        public VaniGuidanceData vani_guidance;
        public RLStateData rl_state;
        public DynamicQuestData dynamic_quest;
    }
}
