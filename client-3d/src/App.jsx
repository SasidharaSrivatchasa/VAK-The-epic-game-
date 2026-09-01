import React, { useEffect, useState } from 'react';
import { OpenWorldSandbox3D } from './components/world/OpenWorldSandbox3D';
import { CinematicGtaHUD } from './components/ui/CinematicGtaHUD';
import { gameState } from './services/gameState';
import { wsService } from './services/websocket';
import { voicecastEngine } from './services/speechRecognition';

export default function App() {
  const [game, setGame] = useState(gameState.getState());
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Subscribe to GameState updates
    const unsubscribe = gameState.subscribe((newState) => {
      setGame({ ...newState });
    });

    // Connect to WebSocket Backend
    wsService
      .connect('ws://localhost:8000/v1/ws/speech-stream')
      .then(() => setIsConnected(true))
      .catch(() => setIsConnected(false));

    wsService.on('connection_status', (status) => setIsConnected(status));
    wsService.on('session_init', (data) => console.log('[VAK Core] Session Init:', data));
    wsService.on('npc_speech_response', (data) => {
      console.log('[VAK Core] Speech Response:', data);
      if (data.vani_guidance) {
        gameState.state.vaniDialogue = {
          speaker: data.vani_guidance.companion_name_te || 'వాణి (VANI Oracle)',
          textTe: data.vani_guidance.speech_te,
          textEn: data.vani_guidance.speech_en,
          emotion: data.vani_guidance.emotion || 'ENCOURAGING'
        };
        gameState.notify();

        // Speak Vani's oracle advice
        if (data.vani_guidance.speech_en) {
          voicecastEngine.speakVani(data.vani_guidance.speech_en);
        }
      }
    });

    return () => {
      unsubscribe();
      wsService.off('connection_status');
      wsService.off('session_init');
      wsService.off('npc_speech_response');
    };
  }, []);

  const handleSendVoicecast = (transcriptJa) => {
    wsService.sendSpeechInput(transcriptJa, "ひかりをはなた");
    gameState.triggerAttack('VAK_BLAST');
  };

  const handleDecipherPoneglyph = (poneglyphId) => {
    gameState.decipherPoneglyph(poneglyphId);
    wsService.sendSpeechInput("光を放て", "光を放て");
  };

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden', backgroundColor: '#030712' }}>
      {/* 3D Photorealistic Open-World Sandbox Canvas */}
      <OpenWorldSandbox3D
        activeSkin={game.currentSkin}
        isAttacking={game.isAttacking}
        lastAttackType={game.lastAttackType}
        activeVehicle={game.activeVehicle}
        heatStars={game.heatStars}
        poneglyphs={game.poneglyphs}
        activeTheme={game.activeTheme}
        activeThemeData={game.activeThemeData}
        onPoneglyphInteract={(pg) => gameState.openPoneglyphDecryption(pg)}
      />

      {/* Cinematic GTA V Style Anime HUD with Real Live Mic */}
      <CinematicGtaHUD
        state={game}
        isConnected={isConnected}
        onSendVoicecast={handleSendVoicecast}
        onDecipherPoneglyph={handleDecipherPoneglyph}
      />
    </div>
  );
}
