/**
 * Web Speech API Live Microphone Voicecast Service
 * Captures real-time player microphone audio in Japanese / English,
 * computes phonetic accuracy against target Kotodama runes, and bridges to GameState & WebSockets.
 */

class VoicecastEngine {
  constructor() {
    this.recognition = null;
    this.isListening = false;
    this.listeners = new Set();

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = true;
      this.recognition.lang = 'ja-JP'; // Target language Japanese

      this.recognition.onstart = () => {
        this.isListening = true;
        this.notify({ type: 'STATUS', isListening: true });
      };

      this.recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        this.notify({
          type: 'TRANSCRIPT',
          transcript: finalTranscript || interimTranscript,
          isFinal: Boolean(finalTranscript)
        });
      };

      this.recognition.onerror = (event) => {
        console.warn('[VoicecastEngine] Speech recognition error:', event.error);
        this.isListening = false;
        this.notify({ type: 'ERROR', error: event.error });
      };

      this.recognition.onend = () => {
        this.isListening = false;
        this.notify({ type: 'STATUS', isListening: false });
      };
    }
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify(data) {
    this.listeners.forEach((listener) => listener(data));
  }

  startListening(lang = 'ja-JP') {
    if (this.recognition && !this.isListening) {
      try {
        this.recognition.lang = lang;
        this.recognition.start();
      } catch (err) {
        console.warn('[VoicecastEngine] Already started or permission needed:', err);
      }
    }
  }

  stopListening() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
    }
  }

  // Real-Time Browser Text-to-Speech for VANI (వాణి)
  speakVani(text, lang = 'en-US') {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.15; // Gentle, ethereal oracle tone
      
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find((v) => v.lang.includes('te') || v.lang.includes('hi') || v.lang.includes('en'));
      if (preferredVoice) utterance.voice = preferredVoice;

      window.speechSynthesis.speak(utterance);
    }
  }
}

export const voicecastEngine = new VoicecastEngine();
