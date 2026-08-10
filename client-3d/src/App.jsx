import React, { useEffect, useState } from 'react';
import { Viewport3D } from './components/Viewport3D';
import { CartographerDeskUI } from './components/CartographerDeskUI';
import { wsService } from './services/websocket';

export default function App() {
  const [isConnected, setIsConnected] = useState(false);
  const [dialogueData, setDialogueData] = useState(null);
  const [activeRune, setActiveRune] = useState('光を放て (Hikari wo Hanate)');

  useEffect(() => {
    // Connect WebSocket
    wsService.connect('ws://localhost:8000/v1/ws/speech-stream')
      .then(() => setIsConnected(true))
      .catch(() => setIsConnected(false));

    // Listeners
    wsService.on('connection_status', (status) => setIsConnected(status));
    wsService.on('session_init', (data) => console.log('[VAK] Session Init:', data));
    wsService.on('npc_speech_response', (data) => {
      console.log('[VAK] NPC Dialogue Response:', data);
      setDialogueData(data);
      if (data.unlocked_rune) {
        setActiveRune(data.unlocked_rune);
      }
    });

    return () => {
      wsService.off('connection_status');
      wsService.off('session_init');
      wsService.off('npc_speech_response');
    };
  }, []);

  const handleSendVoicecast = (transcriptJa) => {
    wsService.sendSpeechInput(transcriptJa, "ひかりをはなた");
  };

  const handleShrineClick = () => {
    wsService.sendSpeechInput("ひかりをはなた", "ひかりをはなた");
  };

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      <Viewport3D activeRune={activeRune} onShrineClick={handleShrineClick} />
      <CartographerDeskUI
        dialogueData={dialogueData}
        isConnected={isConnected}
        onSendVoicecast={handleSendVoicecast}
      />
    </div>
  );
}
