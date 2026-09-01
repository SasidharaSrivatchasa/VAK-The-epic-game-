import React, { useState } from 'react';
import {
  Shield,
  Zap,
  Sparkles,
  Flame,
  Volume2,
  Mic,
  Star,
  Compass,
  AlertTriangle,
  Layers,
  CheckCircle,
  X,
  Crosshair,
  Crown,
  BookOpen
} from 'lucide-react';
import { REGIONAL_SKINS, REGIONAL_KINGS, THE_FIVE_ELDERS, THE_SHADOW_RULER } from '../../config/worldLore';
import { gameState } from '../../services/gameState';

export function AnimeGtaHUD({
  state,
  isConnected,
  onSendVoicecast,
  onDecipherPoneglyph
}) {
  const [voiceInput, setVoiceInput] = useState('ひかりをはなた');
  const [isSkinModalOpen, setIsSkinModalOpen] = useState(false);
  const [isKingsModalOpen, setIsKingsModalOpen] = useState(false);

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

  const handleVoiceSubmit = (e) => {
    e.preventDefault();
    if (voiceInput.trim()) {
      onSendVoicecast(voiceInput);
    }
  };

  const handlePoneglyphDecipherSubmit = () => {
    if (activePoneglyphToDecipher) {
      onDecipherPoneglyph(activePoneglyphToDecipher.id);
    }
  };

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
      {/* ================= TOP ROW: HERO STATS, QUEST, 5 ELDERS / WANTED ================= */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        
        {/* Left: Hero Status & Vak Resonance Gauge */}
        <div className="glass-panel" style={{ pointerEvents: 'auto', padding: '12px 18px', minWidth: '320px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div
                style={{
                  width: '12px',
                  height: '12px',
                  borderRadius: '50%',
                  backgroundColor: currentSkin.auraColor,
                  boxShadow: `0 0 10px ${currentSkin.auraColor}`
                }}
              />
              <strong style={{ color: '#fff', fontSize: '14.5px' }}>{currentSkin.name}</strong>
            </div>

            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                onClick={() => setIsKingsModalOpen(true)}
                style={{
                  background: 'rgba(245,158,11,0.15)',
                  border: '1px solid rgba(245,158,11,0.3)',
                  color: 'var(--accent-gold)',
                  padding: '3px 8px',
                  borderRadius: '6px',
                  fontSize: '11px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <Crown size={12} />
                <span>Kings</span>
              </button>

              <button
                onClick={() => setIsSkinModalOpen(true)}
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  color: '#fff',
                  padding: '3px 8px',
                  borderRadius: '6px',
                  fontSize: '11px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}
              >
                <Layers size={12} />
                <span>Skins</span>
              </button>
            </div>
          </div>

          {/* Health Bar */}
          <div style={{ marginBottom: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94a3b8', marginBottom: '2px' }}>
              <span>HP (Health)</span>
              <span>{health} / {maxHealth}</span>
            </div>
            <div style={{ width: '100%', height: '8px', background: 'rgba(0,0,0,0.5)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: `${(health / maxHealth) * 100}%`, height: '100%', background: 'linear-gradient(90deg, #ef4444 0%, #22c55e 100%)', transition: 'width 0.3s ease' }} />
            </div>
          </div>

          {/* Mana Bar */}
          <div style={{ marginBottom: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#94a3b8', marginBottom: '2px' }}>
              <span>MP (Cosmic Mana)</span>
              <span>{mana} / {maxMana}</span>
            </div>
            <div style={{ width: '100%', height: '6px', background: 'rgba(0,0,0,0.5)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: `${(mana / maxMana) * 100}%`, height: '100%', background: '#06b6d4', transition: 'width 0.3s ease' }} />
            </div>
          </div>

          {/* VAK Primal Frequency Resonance */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--accent-gold)', marginBottom: '2px' }}>
              <span>VAK SOUND FREQUENCY (వాక్)</span>
              <span>{vakResonance}%</span>
            </div>
            <div style={{ width: '100%', height: '6px', background: 'rgba(0,0,0,0.5)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: `${vakResonance}%`, height: '100%', background: 'linear-gradient(90deg, #f59e0b 0%, #fbbf24 100%)', transition: 'width 0.3s ease' }} />
            </div>
          </div>
        </div>

        {/* Center: Main Quest Line */}
        <div className="glass-panel" style={{ pointerEvents: 'auto', padding: '8px 20px', textAlign: 'center', maxWidth: '440px' }}>
          <span style={{ fontSize: '11px', color: 'var(--accent-gold)', fontWeight: 800, letterSpacing: '1px' }}>
            MAIN QUEST
          </span>
          <h4 style={{ fontSize: '13.5px', color: '#fff', margin: '2px 0' }}>{currentQuest.title}</h4>
          <p style={{ fontSize: '11.5px', color: '#cbd5e1', margin: 0 }}>{currentQuest.objectiveEn}</p>
        </div>

        {/* Right: GTA-Style Wanted Stars & 5 Elders Heat */}
        <div className="glass-panel" style={{ pointerEvents: 'auto', padding: '10px 16px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span style={{ fontSize: '12px', fontWeight: 800, color: heatStars > 0 ? '#ef4444' : '#94a3b8', marginRight: '6px' }}>
              WANTED
            </span>
            {[1, 2, 3, 4, 5].map((starNum) => (
              <Star
                key={starNum}
                size={18}
                fill={starNum <= heatStars ? '#ef4444' : 'none'}
                color={starNum <= heatStars ? '#ef4444' : '#475569'}
                style={{
                  filter: starNum <= heatStars ? 'drop-shadow(0 0 6px rgba(239,68,68,0.8))' : 'none'
                }}
              />
            ))}
          </div>

          {heatStars > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(239,68,68,0.2)', padding: '2px 8px', borderRadius: '4px' }}>
              <AlertTriangle size={12} color="#ef4444" />
              <span style={{ fontSize: '10.5px', color: '#fca5a5', fontWeight: 600 }}>
                5 ELDERS INQUISITORS PURSUING
              </span>
            </div>
          )}

          {activeVehicle && (
            <div style={{ fontSize: '11px', color: '#38bdf8', fontWeight: 600 }}>
              ✈ PILOTING CYBER-VIMANA
            </div>
          )}
        </div>
      </div>

      {/* ================= MIDDLE: VANI ORACLE & RELIC COMMENTARY ================= */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
        <aside className="glass-panel" style={{ pointerEvents: 'auto', padding: '14px 18px', maxWidth: '380px', borderRight: '4px solid var(--accent-cyan)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Sparkles size={16} color="var(--accent-cyan)" />
              <strong style={{ fontSize: '13px', color: 'var(--accent-cyan)' }}>{vaniDialogue.speaker}</strong>
            </div>
            <span style={{ fontSize: '10px', background: 'rgba(56,189,248,0.2)', color: 'var(--accent-cyan)', padding: '1px 6px', borderRadius: '8px' }}>
              {vaniDialogue.emotion}
            </span>
          </div>

          <p style={{ fontSize: '12.5px', color: '#f1f5f9', lineHeight: '1.5', margin: '0 0 6px 0' }}>
            {vaniDialogue.textTe}
          </p>
          <p style={{ fontSize: '11px', color: '#94a3b8', margin: 0 }}>
            {vaniDialogue.textEn}
          </p>
        </aside>
      </div>

      {/* ================= BOTTOM ROW: MINI-MAP RADAR & ACTION CONTROLS ================= */}
      <div style={{ display: 'grid', gridTemplateColumns: '200px 1fr', gap: '20px', alignItems: 'end' }}>
        
        {/* Circular Mini-Map Radar */}
        <div className="glass-panel" style={{ pointerEvents: 'auto', width: '180px', height: '180px', borderRadius: '50%', position: 'relative', overflow: 'hidden', border: '2px solid rgba(56,189,248,0.5)', background: 'radial-gradient(circle, rgba(15,23,42,0.85) 0%, rgba(5,8,20,0.95) 100%)' }}>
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

          <div style={{ position: 'absolute', top: '6px', left: '50%', transform: 'translateX(-50%)', fontSize: '10px', fontWeight: 800, color: 'var(--accent-gold)' }}>
            N (SOLARIA)
          </div>

          {/* Player Center Blip */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background: '#22c55e',
              boxShadow: '0 0 8px #22c55e'
            }}
          />

          {/* Poneglyph Blips */}
          {poneglyphs.map((pg) => {
            const relX = 90 + (pg.location[0] - playerPosition[0]) * 1.5;
            const relY = 90 + (pg.location[2] - playerPosition[2]) * 1.5;

            return (
              <div
                key={pg.id}
                style={{
                  position: 'absolute',
                  left: `${Math.min(165, Math.max(15, relX))}px`,
                  top: `${Math.min(165, Math.max(15, relY))}px`,
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: pg.color,
                  boxShadow: `0 0 6px ${pg.color}`
                }}
                title={pg.name}
              />
            );
          })}
        </div>

        {/* Action Controls & Voicecast Bar */}
        <div className="glass-panel" style={{ pointerEvents: 'auto', padding: '14px 20px' }}>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>
            <button
              onClick={() => gameState.triggerAttack('LIGHT')}
              style={{
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#fff',
                padding: '6px 12px',
                borderRadius: '6px',
                fontSize: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Crosshair size={14} color="var(--accent-gold)" />
              <span>[J] Light Attack</span>
            </button>

            <button
              onClick={() => gameState.triggerAttack('VAK_BLAST')}
              style={{
                background: 'rgba(245,158,11,0.15)',
                border: '1px solid rgba(245,158,11,0.4)',
                color: 'var(--accent-gold)',
                padding: '6px 12px',
                borderRadius: '6px',
                fontSize: '12px',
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
                background: 'rgba(6,182,212,0.15)',
                border: '1px solid rgba(6,182,212,0.4)',
                color: '#22d3ee',
                padding: '6px 12px',
                borderRadius: '6px',
                fontSize: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>[F] {activeVehicle ? 'Dismount Vimana' : 'Hijack Vimana'}</span>
            </button>
          </div>

          {/* Voicecast Submission */}
          <form onSubmit={handleVoiceSubmit} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <input
                type="text"
                value={voiceInput}
                onChange={(e) => setVoiceInput(e.target.value)}
                placeholder="Japanese Incantation (e.g. 光を放て / ひかりをはなた)"
                style={{
                  width: '100%',
                  background: 'rgba(0,0,0,0.45)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  padding: '10px 14px 10px 38px',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '14px',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
              <Volume2 size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            </div>

            <button
              type="submit"
              style={{
                background: 'linear-gradient(135deg, var(--accent-gold) 0%, #d97706 100%)',
                border: 'none',
                padding: '10px 18px',
                borderRadius: '8px',
                color: '#000',
                fontWeight: 700,
                fontSize: '13px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Mic size={16} />
              <span>[V] Voicecast</span>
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
            background: 'rgba(5,8,20,0.85)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 100,
            pointerEvents: 'auto'
          }}
        >
          <div className="glass-panel" style={{ width: '680px', padding: '24px', position: 'relative' }}>
            <button
              onClick={() => setIsKingsModalOpen(false)}
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
              <Crown size={22} color="var(--accent-gold)" />
              <h3 style={{ fontSize: '18px', color: '#fff', margin: 0 }}>The Regional Kings of the Realm</h3>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px' }}>
              {regionalKings.map((king) => (
                <div
                  key={king.id}
                  style={{
                    background: 'rgba(0,0,0,0.4)',
                    border: `1px solid ${king.themeColor}50`,
                    borderRadius: '8px',
                    padding: '14px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <h4 style={{ color: king.themeColor, fontSize: '15px', margin: '0 0 4px 0' }}>{king.name}</h4>
                    <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 4px 0' }}>{king.region}</p>
                    <p style={{ fontSize: '11.5px', color: '#cbd5e1', fontStyle: 'italic', margin: 0 }}>"{king.dialogue}"</p>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      onClick={() => gameState.interactWithKing(king.id, 'ALIGN')}
                      style={{
                        background: 'rgba(34,197,94,0.2)',
                        border: '1px solid #22c55e',
                        color: '#4ade80',
                        padding: '6px 12px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        cursor: 'pointer'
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
                        padding: '6px 12px',
                        borderRadius: '6px',
                        fontSize: '12px',
                        cursor: 'pointer'
                      }}
                    >
                      Confront & Conquer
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
            background: 'rgba(5,8,20,0.85)',
            backdropFilter: 'blur(10px)',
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
              width: '520px',
              padding: '28px',
              border: `2px solid ${activePoneglyphToDecipher.color}`,
              boxShadow: `0 0 35px ${activePoneglyphToDecipher.color}40`,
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
              <X size={20} />
            </button>

            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              <span style={{ fontSize: '11px', color: activePoneglyphToDecipher.color, letterSpacing: '2px', fontWeight: 800 }}>
                ANCIENT PONEGLYPH DECRYPTION MATRIX
              </span>
              <h2 style={{ fontSize: '22px', color: '#fff', margin: '4px 0' }}>{activePoneglyphToDecipher.name}</h2>
              <span style={{ fontSize: '12px', color: '#94a3b8' }}>Zone: {activePoneglyphToDecipher.zone}</span>
            </div>

            <div style={{ background: 'rgba(0,0,0,0.5)', padding: '16px', borderRadius: '10px', marginBottom: '16px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ fontSize: '12px', color: 'var(--accent-gold)', marginBottom: '4px' }}>Target Kotodama Rune (Japanese):</div>
              <div style={{ fontSize: '18px', color: '#fff', fontWeight: 700, marginBottom: '10px' }}>{activePoneglyphToDecipher.runeTextJa}</div>
              
              <div style={{ fontSize: '12px', color: 'var(--accent-cyan)', marginBottom: '4px' }}>Telugu Vani Translation:</div>
              <div style={{ fontSize: '14px', color: '#e2e8f0', marginBottom: '10px' }}>{activePoneglyphToDecipher.runeTextTe}</div>

              <div style={{ fontSize: '11.5px', color: '#a855f7' }}>
                <strong>Lore Fragment:</strong> {activePoneglyphToDecipher.loreFragment}
              </div>
            </div>

            <button
              onClick={handlePoneglyphDecipherSubmit}
              style={{
                width: '100%',
                background: `linear-gradient(135deg, ${activePoneglyphToDecipher.color} 0%, #000 150%)`,
                border: 'none',
                padding: '12px',
                borderRadius: '8px',
                color: '#fff',
                fontWeight: 700,
                fontSize: '15px',
                cursor: 'pointer',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <CheckCircle size={18} />
              <span>Decipher Primordial Rune & Shift World Theme</span>
            </button>
          </div>
        </div>
      )}

      {/* ================= REGIONAL SKIN SELECTOR MODAL ================= */}
      {isSkinModalOpen && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            background: 'rgba(5,8,20,0.85)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 100,
            pointerEvents: 'auto'
          }}
        >
          <div className="glass-panel" style={{ width: '620px', padding: '24px', position: 'relative' }}>
            <button
              onClick={() => setIsSkinModalOpen(false)}
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
            >
              <X size={20} />
            </button>

            <h3 style={{ fontSize: '18px', color: '#fff', marginBottom: '16px' }}>Select Regional Faction Skin & Disguise</h3>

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
                      background: isSelected ? 'rgba(255,255,255,0.15)' : 'rgba(0,0,0,0.4)',
                      border: `2px solid ${isSelected ? skin.auraColor : 'rgba(255,255,255,0.1)'}`,
                      borderRadius: '10px',
                      padding: '14px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                      <div style={{ width: '14px', height: '14px', borderRadius: '50%', background: skin.primaryColor, boxShadow: `0 0 8px ${skin.auraColor}` }} />
                      <h4 style={{ fontSize: '14px', color: '#fff', margin: 0 }}>{skin.name}</h4>
                    </div>
                    <p style={{ fontSize: '11px', color: 'var(--accent-gold)', margin: '0 0 4px 0' }}>{skin.titleTe}</p>
                    <p style={{ fontSize: '11px', color: '#cbd5e1', margin: '0 0 4px 0' }}>{skin.description}</p>
                    <span style={{ fontSize: '10.5px', color: '#38bdf8', fontWeight: 600 }}>Buff: {skin.buff}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
