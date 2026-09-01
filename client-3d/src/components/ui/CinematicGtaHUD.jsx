import React, { useState, useEffect } from 'react';
import {
  Shield,
  Zap,
  Sparkles,
  Volume2,
  Mic,
  MicOff,
  Star,
  Compass,
  AlertTriangle,
  Layers,
  CheckCircle,
  X,
  Crosshair,
  Crown,
  Radio,
  Navigation
} from 'lucide-react';
import { REGIONAL_SKINS, REGIONAL_KINGS, THE_FIVE_ELDERS } from '../../config/worldLore';
import { gameState } from '../../services/gameState';
import { voicecastEngine } from '../../services/speechRecognition';

export function CinematicGtaHUD({
  state,
  isConnected,
  onSendVoicecast,
  onDecipherPoneglyph
}) {
  const [voiceInput, setVoiceInput] = useState('ひかりをはなた');
  const [isMicActive, setIsMicActive] = useState(false);
  const [isSkinModalOpen, setIsSkinModalOpen] = useState(false);
  const [isKingsModalOpen, setIsKingsModalOpen] = useState(false);
  const [isAiThemeModalOpen, setIsAiThemeModalOpen] = useState(false);
  const [aiPrompt, setAiPrompt] = useState("");

  const {
    health,
    maxHealth,
    mana,
    maxMana,
    vakResonance,
    heatStars,
    currentSkin,
    activeVehicle,
    currentQuest,
    vaniDialogue,
    isPoneglyphModalOpen,
    activePoneglyphToDecipher,
    playerPosition,
    poneglyphs,
    regionalKings
  } = state;

  // Listen to live microphone speech recognition
  useEffect(() => {
    const unsubscribe = voicecastEngine.subscribe((event) => {
      if (event.type === 'STATUS') {
        setIsMicActive(event.isListening);
      } else if (event.type === 'TRANSCRIPT') {
        setVoiceInput(event.transcript);
        if (event.isFinal) {
          onSendVoicecast(event.transcript);
        }
      }
    });

    return () => unsubscribe();
  }, [onSendVoicecast]);

  const handleVoiceSubmit = (e) => {
    e.preventDefault();
    if (voiceInput.trim()) {
      onSendVoicecast(voiceInput);
    }
  };

  const handleToggleMic = () => {
    if (isMicActive) {
      voicecastEngine.stopListening();
    } else {
      voicecastEngine.startListening('ja-JP');
    }
  };

  const handlePlayVaniVoice = () => {
    if (vaniDialogue?.textEn) {
      voicecastEngine.speakVani(vaniDialogue.textEn);
    }
  };

  // Find nearest Poneglyph for real GTA navigation HUD
  const nearestPoneglyph = poneglyphs.reduce((nearest, pg) => {
    const dist = Math.hypot(pg.location[0] - playerPosition[0], pg.location[2] - playerPosition[2]);
    if (!nearest || dist < nearest.dist) {
      return { ...pg, dist: Math.round(dist) };
    }
    return nearest;
  }, null);

  return (
    <div
      style={{
        position: 'relative',
        zIndex: 10,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '16px',
        boxSizing: 'border-box'
      }}
    >
      {/* ================= TOP ROW: HERO STATS & GTA WANTED HEAT ================= */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        
        {/* Left: Player Status, Gauges & Skin Swapper */}
        <div className="glass-panel" style={{ pointerEvents: 'auto', padding: '14px 20px', minWidth: '340px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '14px',
                  height: '14px',
                  borderRadius: '50%',
                  backgroundColor: currentSkin.auraColor,
                  boxShadow: `0 0 12px ${currentSkin.auraColor}`
                }}
              />
              <div>
                <strong style={{ color: '#fff', fontSize: '15px' }}>{currentSkin.name}</strong>
                <span style={{ display: 'block', fontSize: '11px', color: 'var(--accent-gold)' }}>{currentSkin.titleTe}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                onClick={() => setIsKingsModalOpen(true)}
                style={{
                  background: 'rgba(245,158,11,0.15)',
                  border: '1px solid rgba(245,158,11,0.4)',
                  color: 'var(--accent-gold)',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  fontSize: '11.5px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontWeight: 700
                }}
              >
                <Crown size={13} />
                <span>Kings</span>
              </button>

              <button
                onClick={() => setIsSkinModalOpen(true)}
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  color: '#fff',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  fontSize: '11.5px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <Layers size={13} />
                <span>Skins</span>
              </button>

              <button
                onClick={() => setIsAiThemeModalOpen(true)}
                style={{
                  background: 'rgba(168,85,247,0.15)',
                  border: '1px solid rgba(168,85,247,0.4)',
                  color: '#d8b4fe',
                  padding: '4px 10px',
                  borderRadius: '6px',
                  fontSize: '11.5px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontWeight: 700
                }}
              >
                <Sparkles size={13} />
                <span>AI Theme</span>
              </button>
            </div>
          </div>

          {/* Health Bar (Red/Green) */}
          <div style={{ marginBottom: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94a3b8', marginBottom: '2px' }}>
              <span>HP (Health)</span>
              <span>{health} / {maxHealth}</span>
            </div>
            <div style={{ width: '100%', height: '8px', background: 'rgba(0,0,0,0.6)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: `${(health / maxHealth) * 100}%`, height: '100%', background: 'linear-gradient(90deg, #ef4444 0%, #22c55e 100%)', transition: 'width 0.3s ease' }} />
            </div>
          </div>

          {/* Cosmic Mana Bar (Cyan) */}
          <div style={{ marginBottom: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94a3b8', marginBottom: '2px' }}>
              <span>MP (Cosmic Mana)</span>
              <span>{mana} / {maxMana}</span>
            </div>
            <div style={{ width: '100%', height: '6px', background: 'rgba(0,0,0,0.6)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: `${(mana / maxMana) * 100}%`, height: '100%', background: '#06b6d4', transition: 'width 0.3s ease' }} />
            </div>
          </div>

          {/* VAK Sound Resonance (432Hz) */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--accent-gold)', marginBottom: '2px' }}>
              <span>VAK RESONANCE (వాక్ - 432Hz)</span>
              <span>{vakResonance}%</span>
            </div>
            <div style={{ width: '100%', height: '6px', background: 'rgba(0,0,0,0.6)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: `${vakResonance}%`, height: '100%', background: 'linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)', transition: 'width 0.3s ease' }} />
            </div>
          </div>
        </div>

        {/* Center: Main Quest & Distance Waypoint Navigation */}
        <div className="glass-panel" style={{ pointerEvents: 'auto', padding: '10px 24px', textAlign: 'center', maxWidth: '460px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
            <Navigation size={13} color="var(--accent-gold)" />
            <span style={{ fontSize: '11px', color: 'var(--accent-gold)', fontWeight: 800, letterSpacing: '1px' }}>
              ACTIVE MISSION & WAYPOINT
            </span>
          </div>
          <h4 style={{ fontSize: '14px', color: '#fff', margin: '2px 0' }}>{currentQuest.title}</h4>
          <p style={{ fontSize: '11.5px', color: '#cbd5e1', margin: '0 0 6px 0' }}>{currentQuest.objectiveEn}</p>
          
          {nearestPoneglyph && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(56,189,248,0.15)', padding: '2px 10px', borderRadius: '12px', fontSize: '11px', color: '#38bdf8' }}>
              <Compass size={12} />
              <span>Target Beacon: {nearestPoneglyph.name} — <strong>{nearestPoneglyph.dist}m</strong> away</span>
            </div>
          )}
        </div>

        {/* Right: GTA 5-Star Wanted Meter */}
        <div className="glass-panel" style={{ pointerEvents: 'auto', padding: '12px 18px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: '13px', fontWeight: 900, color: heatStars > 0 ? '#ef4444' : '#94a3b8', marginRight: '6px' }}>
              WANTED
            </span>
            {[1, 2, 3, 4, 5].map((starNum) => (
              <Star
                key={starNum}
                size={20}
                fill={starNum <= heatStars ? '#ef4444' : 'none'}
                color={starNum <= heatStars ? '#ef4444' : '#475569'}
                style={{
                  filter: starNum <= heatStars ? 'drop-shadow(0 0 8px rgba(239,68,68,0.9))' : 'none'
                }}
              />
            ))}
          </div>

          {heatStars > 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(239,68,68,0.25)', padding: '3px 10px', borderRadius: '6px' }}>
              <AlertTriangle size={13} color="#ef4444" />
              <span style={{ fontSize: '11px', color: '#fca5a5', fontWeight: 700 }}>
                5 ELDERS INQUISITORS PURSUING
              </span>
            </div>
          ) : (
            <span style={{ fontSize: '11px', color: '#4ade80' }}>All Clear • No Heat</span>
          )}

          {activeVehicle && (
            <div style={{ fontSize: '11.5px', color: '#38bdf8', fontWeight: 700 }}>
              ✈ COMMANDEERED CYBER-VIMANA
            </div>
          )}
        </div>
      </div>

      {/* ================= MIDDLE: VANI ORACLE COMMENTARY WITH AUDIO SYNTHESIS ================= */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
        <aside className="glass-panel" style={{ pointerEvents: 'auto', padding: '16px 20px', maxWidth: '420px', borderRight: '4px solid var(--accent-cyan)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={18} color="var(--accent-cyan)" />
              <strong style={{ fontSize: '14px', color: 'var(--accent-cyan)' }}>{vaniDialogue.speaker}</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button
                onClick={handlePlayVaniVoice}
                title="Play VANI Voice Speech"
                style={{ background: 'rgba(56,189,248,0.2)', border: 'none', color: 'var(--accent-cyan)', padding: '4px', borderRadius: '4px', cursor: 'pointer' }}
              >
                <Volume2 size={14} />
              </button>
              <span style={{ fontSize: '10.5px', background: 'rgba(56,189,248,0.2)', color: 'var(--accent-cyan)', padding: '2px 8px', borderRadius: '8px' }}>
                {vaniDialogue.emotion}
              </span>
            </div>
          </div>

          <p style={{ fontSize: '13px', color: '#f1f5f9', lineHeight: '1.6', margin: '0 0 6px 0' }}>
            {vaniDialogue.textTe}
          </p>
          <p style={{ fontSize: '11.5px', color: '#94a3b8', margin: 0 }}>
            {vaniDialogue.textEn}
          </p>
        </aside>
      </div>

      {/* ================= BOTTOM ROW: GTA V STYLE 3D MINI-MAP RADAR & ACTION BAR ================= */}
      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: '20px', alignItems: 'end' }}>
        
        {/* GTA V Style Circular 3D Mini-Map Radar */}
        <div className="glass-panel" style={{ pointerEvents: 'auto', width: '200px', height: '200px', borderRadius: '50%', position: 'relative', overflow: 'hidden', border: '2px solid rgba(56,189,248,0.6)', background: 'radial-gradient(circle, rgba(15,23,42,0.9) 0%, rgba(3,7,18,0.98) 100%)' }}>
          {/* Compass Radar Sweep */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: '100%',
              height: '100%',
              transform: 'translate(-50%, -50%)',
              border: '1px dashed rgba(56,189,248,0.3)',
              borderRadius: '50%'
            }}
          />

          <div style={{ position: 'absolute', top: '8px', left: '50%', transform: 'translateX(-50%)', fontSize: '11px', fontWeight: 900, color: 'var(--accent-gold)' }}>
            N (SOLARIA)
          </div>

          {/* Player Center Blip & Heading Arrow */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: '#22c55e',
              boxShadow: '0 0 10px #22c55e'
            }}
          />

          {/* Poneglyph World Navigation Blips */}
          {poneglyphs.map((pg) => {
            const relX = 100 + (pg.location[0] - playerPosition[0]) * 1.6;
            const relY = 100 + (pg.location[2] - playerPosition[2]) * 1.6;

            return (
              <div
                key={pg.id}
                style={{
                  position: 'absolute',
                  left: `${Math.min(180, Math.max(15, relX))}px`,
                  top: `${Math.min(180, Math.max(15, relY))}px`,
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  background: pg.color,
                  boxShadow: `0 0 8px ${pg.color}`
                }}
                title={pg.name}
              />
            );
          })}
        </div>

        {/* Combat Action Controls & Real Microphone Voicecasting Bar */}
        <div className="glass-panel" style={{ pointerEvents: 'auto', padding: '16px 24px' }}>
          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '10px', marginBottom: '12px', flexWrap: 'wrap' }}>
            <button
              onClick={() => gameState.triggerAttack('LIGHT')}
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#fff',
                padding: '8px 14px',
                borderRadius: '8px',
                fontSize: '12.5px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Crosshair size={14} color="var(--accent-gold)" />
              <span>[J] Sun Flame Slash</span>
            </button>

            <button
              onClick={() => gameState.triggerAttack('VAK_BLAST')}
              style={{
                background: 'rgba(245,158,11,0.2)',
                border: '1px solid rgba(245,158,11,0.5)',
                color: 'var(--accent-gold)',
                padding: '8px 14px',
                borderRadius: '8px',
                fontSize: '12.5px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontWeight: 700
              }}
            >
              <Zap size={14} />
              <span>[K] Vak Sound Blast (432Hz)</span>
            </button>

            <button
              onClick={() => gameState.toggleVehicle('CYBER_VIMANA')}
              style={{
                background: 'rgba(6,182,212,0.2)',
                border: '1px solid rgba(6,182,212,0.5)',
                color: '#22d3ee',
                padding: '8px 14px',
                borderRadius: '8px',
                fontSize: '12.5px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontWeight: 600
              }}
            >
              <span>[F] {activeVehicle ? 'Dismount Aircraft' : 'Commandeer Vimana'}</span>
            </button>
          </div>

          {/* Real Microphone Voicecast Input Bar */}
          <form onSubmit={handleVoiceSubmit} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <input
                type="text"
                value={voiceInput}
                onChange={(e) => setVoiceInput(e.target.value)}
                placeholder="Speak into microphone or type Japanese incantation (e.g. 光を放て)"
                style={{
                  width: '100%',
                  background: isMicActive ? 'rgba(239,68,68,0.15)' : 'rgba(0,0,0,0.5)',
                  border: `1px solid ${isMicActive ? '#ef4444' : 'rgba(255,255,255,0.2)'}`,
                  padding: '12px 16px 12px 42px',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '14.5px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
              <Radio size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: isMicActive ? '#ef4444' : 'var(--text-muted)' }} />
            </div>

            <button
              type="button"
              onClick={handleToggleMic}
              style={{
                background: isMicActive ? 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)' : 'rgba(255,255,255,0.1)',
                border: `1px solid ${isMicActive ? '#ef4444' : 'rgba(255,255,255,0.2)'}`,
                padding: '12px 16px',
                borderRadius: '8px',
                color: '#fff',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              {isMicActive ? <MicOff size={16} /> : <Mic size={16} />}
              <span>{isMicActive ? 'Listening (Mic Active)' : '[V] Live Mic'}</span>
            </button>

            <button
              type="submit"
              style={{
                background: 'linear-gradient(135deg, var(--accent-gold) 0%, #d97706 100%)',
                border: 'none',
                padding: '12px 20px',
                borderRadius: '8px',
                color: '#000',
                fontWeight: 800,
                fontSize: '14px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                boxShadow: '0 0 15px rgba(245,158,11,0.4)'
              }}
            >
              <Zap size={16} />
              <span>Cast Incantation</span>
            </button>
          </form>
        </div>
      </div>

      {/* ================= REGIONAL KINGS ALLIANCE / CONQUEST MODAL ================= */}
      {isKingsModalOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(3,7,18,0.88)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 100,
            pointerEvents: 'auto'
          }}
        >
          <div className="glass-panel" style={{ width: '700px', padding: '28px', position: 'relative' }}>
            <button
              onClick={() => setIsKingsModalOpen(false)}
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
            >
              <X size={22} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px' }}>
              <Crown size={24} color="var(--accent-gold)" />
              <h3 style={{ fontSize: '20px', color: '#fff', margin: 0 }}>The Regional Monarchs of the Realm</h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '14px' }}>
              {regionalKings.map((king) => (
                <div
                  key={king.id}
                  style={{
                    background: 'rgba(0,0,0,0.5)',
                    border: `1px solid ${king.themeColor}60`,
                    borderRadius: '10px',
                    padding: '16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <h4 style={{ color: king.themeColor, fontSize: '16px', margin: '0 0 4px 0' }}>{king.name}</h4>
                    <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 4px 0' }}>{king.region}</p>
                    <p style={{ fontSize: '12px', color: '#cbd5e1', fontStyle: 'italic', margin: 0 }}>"{king.dialogue}"</p>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => gameState.interactWithKing(king.id, 'ALIGN')}
                      style={{
                        background: 'rgba(34,197,94,0.2)',
                        border: '1px solid #22c55e',
                        color: '#4ade80',
                        padding: '8px 14px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        cursor: 'pointer',
                        fontWeight: 600
                      }}
                    >
                      Form Alliance
                    </button>
                    <button
                      onClick={() => gameState.interactWithKing(king.id, 'CONQUER')}
                      style={{
                        background: 'rgba(239,68,68,0.2)',
                        border: '1px solid #ef4444',
                        color: '#f87171',
                        padding: '8px 14px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        cursor: 'pointer',
                        fontWeight: 600
                      }}
                    >
                      Conquer Throne
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= PONEGLYPH DECRYPTION MATRIX MODAL ================= */}
      {isPoneglyphModalOpen && activePoneglyphToDecipher && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(3,7,18,0.88)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 100,
            pointerEvents: 'auto'
          }}
        >
          <div
            className="glass-panel"
            style={{
              width: '540px',
              padding: '30px',
              border: `2px solid ${activePoneglyphToDecipher.color}`,
              boxShadow: `0 0 40px ${activePoneglyphToDecipher.color}50`,
              position: 'relative'
            }}
          >
            <button
              onClick={() => gameState.closePoneglyphModal()}
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                background: 'none',
                border: 'none',
                color: '#fff',
                cursor: 'pointer'
              }}
            >
              <X size={22} />
            </button>

            <div style={{ textAlign: 'center', marginBottom: '18px' }}>
              <span style={{ fontSize: '11px', color: activePoneglyphToDecipher.color, letterSpacing: '2px', fontWeight: 900 }}>
                ANCIENT PONEGLYPH DECRYPTION MATRIX
              </span>
              <h2 style={{ fontSize: '24px', color: '#fff', margin: '4px 0' }}>{activePoneglyphToDecipher.name}</h2>
              <span style={{ fontSize: '12px', color: '#94a3b8' }}>Zone: {activePoneglyphToDecipher.zone}</span>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.6)', padding: '18px', borderRadius: '10px', marginBottom: '18px', border: '1px solid rgba(255,255,255,0.15)' }}>
              <div style={{ fontSize: '12px', color: 'var(--accent-gold)', marginBottom: '4px' }}>Target Kotodama Rune (Japanese):</div>
              <div style={{ fontSize: '20px', color: '#fff', fontWeight: 800, marginBottom: '10px' }}>{activePoneglyphToDecipher.runeTextJa}</div>
              
              <div style={{ fontSize: '12px', color: 'var(--accent-cyan)', marginBottom: '4px' }}>Telugu Vani Translation:</div>
              <div style={{ fontSize: '15px', color: '#e2e8f0', marginBottom: '10px' }}>{activePoneglyphToDecipher.runeTextTe}</div>

              <div style={{ fontSize: '12px', color: '#c084fc' }}>
                <strong>Suppressed History:</strong> {activePoneglyphToDecipher.loreFragment}
              </div>
            </div>

            <button
              onClick={() => onDecipherPoneglyph(activePoneglyphToDecipher.id)}
              style={{
                width: '100%',
                background: `linear-gradient(135deg, ${activePoneglyphToDecipher.color} 0%, #000 160%)`,
                border: 'none',
                padding: '14px',
                borderRadius: '8px',
                color: '#fff',
                fontWeight: 800,
                fontSize: '15px',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <CheckCircle size={20} />
              <span>Decipher Primordial Rune & Shift World Atmosphere</span>
            </button>
          </div>
        </div>
      )}

      {/* ================= REGIONAL SKIN DISGUISE SELECTOR ================= */}
      {isSkinModalOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(3,7,18,0.88)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 100,
            pointerEvents: 'auto'
          }}
        >
          <div className="glass-panel" style={{ width: '640px', padding: '26px', position: 'relative' }}>
            <button
              onClick={() => setIsSkinModalOpen(false)}
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
            >
              <X size={22} />
            </button>

            <h3 style={{ fontSize: '20px', color: '#fff', marginBottom: '18px' }}>Select Faction Armor & Skin Disguise</h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px' }}>
              {REGIONAL_SKINS.map((skin) => {
                const isSelected = skin.id === currentSkin.id;
                return (
                  <div
                    key={skin.id}
                    onClick={() => {
                      gameState.swapSkin(skin.id);
                      setIsSkinModalOpen(false);
                    }}
                    style={{
                      background: isSelected ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.5)',
                      border: `2px solid ${isSelected ? skin.auraColor : 'rgba(255,255,255,0.12)'}`,
                      borderRadius: '10px',
                      padding: '16px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: skin.primaryColor, boxShadow: `0 0 10px ${skin.auraColor}` }} />
                      <h4 style={{ fontSize: '15px', color: '#fff', margin: 0 }}>{skin.name}</h4>
                    </div>
                    <p style={{ fontSize: '11.5px', color: 'var(--accent-gold)', margin: '0 0 4px 0' }}>{skin.titleTe}</p>
                    <p style={{ fontSize: '11.5px', color: '#cbd5e1', margin: '0 0 4px 0' }}>{skin.description}</p>
                    <span style={{ fontSize: '11px', color: '#38bdf8', fontWeight: 700 }}>Buff: {skin.buff}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= AI THEME GENERATOR MODAL ================= */}
      {isAiThemeModalOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(3,7,18,0.88)',
            backdropFilter: 'blur(12px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 100,
            pointerEvents: 'auto'
          }}
        >
          <div className="glass-panel" style={{ width: '480px', padding: '26px', position: 'relative' }}>
            <button
              onClick={() => setIsAiThemeModalOpen(false)}
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
            >
              <X size={22} />
            </button>

            <h3 style={{ fontSize: '20px', color: '#d8b4fe', marginBottom: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={20} /> AI Atmospheric Shift
            </h3>
            
            <p style={{ color: '#cbd5e1', fontSize: '13px', marginBottom: '20px' }}>
              Describe the cinematic theme you want for the world. The AI will generate a dynamic color palette for the skies, fog, terrain, and magic crystals.
            </p>

            <textarea
              value={aiPrompt}
              onChange={(e) => setAiPrompt(e.target.value)}
              placeholder="e.g. A toxic wasteland with bright green acid fog and a blood red moon..."
              style={{
                width: '100%',
                height: '80px',
                background: 'rgba(0,0,0,0.4)',
                border: '1px solid rgba(168,85,247,0.4)',
                borderRadius: '8px',
                padding: '12px',
                color: '#fff',
                fontFamily: 'monospace',
                fontSize: '13px',
                resize: 'none',
                outline: 'none',
                marginBottom: '16px'
              }}
            />

            <button
              onClick={() => {
                if(aiPrompt) {
                  gameState.generateCustomTheme(aiPrompt);
                  setIsAiThemeModalOpen(false);
                  setAiPrompt("");
                }
              }}
              disabled={gameState.getState().isGeneratingTheme}
              style={{
                width: '100%',
                background: 'linear-gradient(90deg, #9333ea, #c084fc)',
                border: 'none',
                padding: '12px',
                borderRadius: '8px',
                color: '#fff',
                fontWeight: 'bold',
                cursor: gameState.getState().isGeneratingTheme ? 'not-allowed' : 'pointer',
                opacity: gameState.getState().isGeneratingTheme ? 0.6 : 1
              }}
            >
              {gameState.getState().isGeneratingTheme ? 'Generating Cosmos...' : 'Generate Theme'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
