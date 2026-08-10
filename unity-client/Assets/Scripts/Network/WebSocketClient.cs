using System;
using System.Collections.Concurrent;
using System.Net.WebSockets;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using UnityEngine;
using VAK.Models;

namespace VAK.Network
{
    public class WebSocketClient : MonoBehaviour
    {
        [Header("Server Configuration")]
        [SerializeField] private string serverUrl = "ws://localhost:8000/v1/ws/speech-stream";
        [SerializeField] private bool autoConnectOnStart = true;

        private ClientWebSocket _webSocket;
        private CancellationTokenSource _cts;
        private readonly ConcurrentQueue<Action> _mainThreadQueue = new ConcurrentQueue<Action>();

        public static WebSocketClient Instance { get; private set; }

        public event Action<AIDialogueResponse> OnDialogueReceived;
        public event Action<SessionInitEvent> OnSessionInitialized;
        public event Action<bool> OnConnectionStatusChanged;

        private void Awake()
        {
            if (Instance == null)
            {
                Instance = this;
                DontDestroyOnLoad(gameObject);
            }
            else
            {
                Destroy(gameObject);
            }
        }

        private async void Start()
        {
            if (autoConnectOnStart)
            {
                await ConnectAsync();
            }
        }

        private void Update()
        {
            while (_mainThreadQueue.TryDequeue(out var action))
            {
                action?.Invoke();
            }
        }

        public async Task ConnectAsync()
        {
            _cts = new CancellationTokenSource();
            _webSocket = new ClientWebSocket();

            try
            {
                Debug.Log($"[VAK WebSocket] Connecting to {serverUrl}...");
                await _webSocket.ConnectAsync(new Uri(serverUrl), _cts.Token);
                
                QueueOnMainThread(() => OnConnectionStatusChanged?.Invoke(true));
                Debug.Log("[VAK WebSocket] Connection established!");

                _ = ReceiveLoopAsync();
            }
            catch (Exception ex)
            {
                Debug.LogError($"[VAK WebSocket] Connection error: {ex.Message}");
                QueueOnMainThread(() => OnConnectionStatusChanged?.Invoke(false));
            }
        }

        public async void SendSpeechInput(string transcriptJa, string targetPhrase = "ひかりをはなた")
        {
            if (_webSocket == null || _webSocket.State != WebSocketState.Open)
            {
                Debug.LogWarning("[VAK WebSocket] Cannot send message - socket not open.");
                return;
            }

            var request = new SpeechFrameRequest
            {
                transcript_ja = transcriptJa,
                target_phrase = targetPhrase
            };

            string json = JsonUtility.ToJson(request);
            byte[] bytes = Encoding.UTF8.GetBytes(json);

            try
            {
                await _webSocket.SendAsync(
                    new ArraySegment<byte>(bytes),
                    WebSocketMessageType.Text,
                    true,
                    _cts.Token
                );
                Debug.Log($"[VAK WebSocket] Sent speech utterance: {json}");
            }
            catch (Exception ex)
            {
                Debug.LogError($"[VAK WebSocket] Send error: {ex.Message}");
            }
        }

        private async Task ReceiveLoopAsync()
        {
            var buffer = new byte[8192];
            try
            {
                while (_webSocket.State == WebSocketState.Open)
                {
                    var result = await _webSocket.ReceiveAsync(new ArraySegment<byte>(buffer), _cts.Token);

                    if (result.MessageType == WebSocketMessageType.Close)
                    {
                        await _webSocket.CloseAsync(WebSocketCloseStatus.NormalClosure, "Closing", _cts.Token);
                        QueueOnMainThread(() => OnConnectionStatusChanged?.Invoke(false));
                        break;
                    }

                    string jsonMessage = Encoding.UTF8.GetString(buffer, 0, result.Count);
                    ProcessIncomingMessage(jsonMessage);
                }
            }
            catch (Exception ex)
            {
                Debug.LogError($"[VAK WebSocket] Receive loop error: {ex.Message}");
                QueueOnMainThread(() => OnConnectionStatusChanged?.Invoke(false));
            }
        }

        private void ProcessIncomingMessage(string json)
        {
            try
            {
                if (json.Contains("session_init"))
                {
                    var sessionEvent = JsonUtility.FromJson<SessionInitEvent>(json);
                    QueueOnMainThread(() => OnSessionInitialized?.Invoke(sessionEvent));
                }
                else if (json.Contains("npc_speech_response"))
                {
                    var dialogueEvent = JsonUtility.FromJson<AIDialogueResponse>(json);
                    QueueOnMainThread(() => OnDialogueReceived?.Invoke(dialogueEvent));
                }
            }
            catch (Exception ex)
            {
                Debug.LogError($"[VAK WebSocket] JSON Parse error: {ex.Message}");
            }
        }

        private void QueueOnMainThread(Action action)
        {
            _mainThreadQueue.Enqueue(action);
        }

        private async void OnDestroy()
        {
            _cts?.Cancel();
            if (_webSocket != null && _webSocket.State == WebSocketState.Open)
            {
                await _webSocket.CloseAsync(WebSocketCloseStatus.NormalClosure, "App Quit", CancellationToken.None);
            }
        }
    }
}
