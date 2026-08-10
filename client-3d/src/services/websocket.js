class WebSocketService {
  constructor() {
    this.ws = null;
    this.listeners = new Map();
    this.connected = false;
    this.mockMode = false;
  }

  connect(url = 'ws://localhost:8000/v1/ws/speech-stream') {
    return new Promise((resolve) => {
      try {
        this.ws = new WebSocket(url);

        this.ws.onopen = () => {
          console.log('[VAK Web3D WS] Connected to backend core.');
          this.connected = true;
          this.mockMode = false;
          this.emit('connection_status', true);
          resolve(true);
        };

        this.ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            this.emit(data.event_type || 'message', data);
          } catch (e) {
            console.error('[VAK Web3D WS] JSON parse error:', e);
          }
        };

        this.ws.onclose = () => {
          console.log('[VAK Web3D WS] Direct backend offline - Activating local client simulation mode.');
          this.activateMockMode();
          resolve(true);
        };

        this.ws.onerror = () => {
          console.log('[VAK Web3D WS] Connection error - Activating local client simulation mode.');
          this.activateMockMode();
          resolve(true);
        };
      } catch (err) {
        this.activateMockMode();
        resolve(true);
      }
    });
  }

  activateMockMode() {
    this.connected = true;
    this.mockMode = true;
    this.emit('connection_status', true);
  }

  sendSpeechInput(transcriptJa, targetPhrase = "ひかりをはなた") {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      const payload = {
        event_type: 'speech_input',
        transcript_ja: transcriptJa,
        target_phrase: targetPhrase
      };
      this.ws.send(JSON.stringify(payload));
    } else {
      // Mock Response Fallback for Instant Browser Playability
      setTimeout(() => {
        const mockResponse = {
          event_type: 'npc_speech_response',
          npc_key: 'shrine_guardian_kaito',
          npc_name_ja: 'カイト (Kaito)',
          npc_name_te: 'కైటో (Kaito - సంరక్షకుడు)',
          dialogue: {
            ja: '素晴らしい！光の言葉が神殿に響き渡りました。（素晴らしい！）',
            te: 'అద్భుతం! మీ జపంతో సూర్య గుడి శోభాయమానంగా వెలిగిపోయింది. (+25 మనా గ్రహించబడింది).',
            en: 'Awesome! The light incantation resonated with the shrine. (+25 Mana Gained).',
            ipa: '[çikaɾi ɰo hanate]'
          },
          pronunciation_accuracy: 94.8,
          mana_gained: 25,
          unlocked_rune: 'Rune of Dawn (光のルーン)',
          quest_status: 'COMPLETED'
        };
        this.emit('npc_speech_response', mockResponse);
      }, 300);
    }
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      const filtered = this.listeners.get(event).filter(cb => cb !== callback);
      this.listeners.set(event, filtered);
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(cb => cb(data));
    }
  }
}

export const wsService = new WebSocketService();
