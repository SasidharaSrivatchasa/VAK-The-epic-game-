using System;
using UnityEngine;
using UnityEngine.UI;
using VAK.Models;
using VAK.Network;

namespace VAK.UI
{
    public class UIManager : MonoBehaviour
    {
        [Header("3-Language UI Components")]
        [Header("1. English System / HUD (EN)")]
        [SerializeField] private Text systemStatusText;
        [SerializeField] private Text questObjectiveEN;
        [SerializeField] private Text manaScoreText;

        [Header("2. Telugu Native Companion Panel (TE)")]
        [SerializeField] private GameObject companionHintPanel;
        [SerializeField] private Text companionTextTE;

        [Header("3. Japanese Target Dialogue & Voicecasting (JA)")]
        [SerializeField] private Text npcNameJA;
        [SerializeField] private Text npcDialogueJA;
        [SerializeField] private Text ipaPhoneticsGuide;
        [SerializeField] private InputField speechInputFieldJA;
        [SerializeField] private Button voicecastSubmitButton;

        [Header("Connection Badge")]
        [SerializeField] private Image connectionIndicator;
        [SerializeField] private Color connectedColor = Color.green;
        [SerializeField] private Color disconnectedColor = Color.red;

        private void Start()
        {
            if (WebSocketClient.Instance != null)
            {
                WebSocketClient.Instance.OnDialogueReceived += HandleDialogueReceived;
                WebSocketClient.Instance.OnSessionInitialized += HandleSessionInitialized;
                WebSocketClient.Instance.OnConnectionStatusChanged += UpdateConnectionStatus;
            }

            if (voicecastSubmitButton != null)
            {
                voicecastSubmitButton.onClick.AddListener(OnSubmitVoicecast);
            }

            // Set default initial 3-language HUD state
            SetInitialHUDState();
        }

        private void SetInitialHUDState()
        {
            if (systemStatusText != null)
                systemStatusText.text = "SYSTEM: Connected | Region: Shrine of Sol";
            
            if (questObjectiveEN != null)
                questObjectiveEN.text = "QUEST [EN]: Recite 'Hikari wo Hanate' to awaken the Shrine of Sol.";

            if (companionTextTE != null)
                companionTextTE.text = "సాహసికుడా! సూర్య దేవుని ఆలయాన్ని మేల్కొలపడానికి 'Hikari wo Hanate' అని స్పష్టంగా పలకండి.";

            if (npcNameJA != null)
                npcNameJA.text = "カイト (Guardian Kaito)";

            if (npcDialogueJA != null)
                npcDialogueJA.text = "「ソルの神殿へようこそ。光の試練を受けよ。」";

            if (ipaPhoneticsGuide != null)
                ipaPhoneticsGuide.text = "IPA Guide: [çikaɾi ɰo hanate]";
        }

        private void OnSubmitVoicecast()
        {
            string inputText = speechInputFieldJA != null ? speechInputFieldJA.text : "ひかりをはなた";
            if (string.IsNullOrEmpty(inputText))
            {
                inputText = "ひかりをはなた";
            }

            Debug.Log($"[VAK UIManager] Submitting Japanese Voicecast: '{inputText}'");
            if (WebSocketClient.Instance != null)
            {
                WebSocketClient.Instance.SendSpeechInput(inputText, "ひかりをはなた");
            }
        }

        private void HandleDialogueReceived(AIDialogueResponse response)
        {
            Debug.Log($"[VAK UIManager] Dialogue Response Received. Accuracy: {response.pronunciation_accuracy}%");

            if (npcDialogueJA != null)
                npcDialogueJA.text = response.dialogue.ja;

            if (companionTextTE != null)
                companionTextTE.text = response.dialogue.te;

            if (questObjectiveEN != null)
                questObjectiveEN.text = $"SYSTEM [EN]: {response.dialogue.en}";

            if (ipaPhoneticsGuide != null)
                ipaPhoneticsGuide.text = $"IPA: {response.dialogue.ipa}";

            if (manaScoreText != null)
                manaScoreText.text = $"MANA: +{response.mana_gained} | Accuracy: {response.pronunciation_accuracy}%";
        }

        private void HandleSessionInitialized(SessionInitEvent sessionEvent)
        {
            if (systemStatusText != null)
                systemStatusText.text = $"SYSTEM [EN]: {sessionEvent.message_en}";
        }

        private void UpdateConnectionStatus(bool isConnected)
        {
            if (connectionIndicator != null)
            {
                connectionIndicator.color = isConnected ? connectedColor : disconnectedColor;
            }
        }

        private void OnDestroy()
        {
            if (WebSocketClient.Instance != null)
            {
                WebSocketClient.Instance.OnDialogueReceived -= HandleDialogueReceived;
                WebSocketClient.Instance.OnSessionInitialized -= HandleSessionInitialized;
                WebSocketClient.Instance.OnConnectionStatusChanged -= UpdateConnectionStatus;
            }
        }
    }
}
