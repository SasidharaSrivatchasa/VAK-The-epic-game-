import React, { useState } from 'react';
import { Mic, Sparkles, Shield, Compass, BookOpen, Volume2, Wifi, Zap, Award, Flame } from 'lucide-react';

export function CartographerDeskUI({ dialogueData, isConnected, onSendVoicecast }) {
  const [inputText, setInputText] = useState('ひかりをはなた');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputText.trim()) {
      onSendVoicecast(inputText);
    }
  };

  const vaniData = dialogueData?.vani_guidance;
  const rlState = dialogueData?.rl_state;
  const dynamicQuest = dialogueData?.dynamic_quest;

  const jaText = dialogueData?.dialogue?.ja || "「ソルの神殿へようこそ。光の試練を受けよ。」";
  const teText = vaniData?.speech_te || dialogueData?.dialogue?.te || "సాహసికుడా! వాణి (VANI) మీకు తోడుగా ఉంటుంది. సూర్య గుడిని మేల్కొలపడానికి 'Hikari wo Hanate' అని పలకండి.";
  const enText = dynamicQuest?.objective_en || dialogueData?.dialogue?.en || "SYSTEM: Recite 'Hikari wo Hanate' (光を放て) to awaken the Shrine of Sol.";
  const ipaText = dialogueData?.dialogue?.ipa || "[çikaɾi ɰo hanate]";
  const accuracy = dialogueData?.pronunciation_accuracy || 0;
  const manaGained = dialogueData?.mana_gained || 0;
  const currentTier = rlState?.current_tier || "APPRENTICE";
  const chapterTitle = dynamicQuest?.chapter_title || "Chapter I: Awakening at the Solaria Shrine";
  const rewardSkin = dynamicQuest?.reward_skin || "Solaria Novice Robes";

  return (
    <div style={{ position: 'relative', zIndex: 10, width: '100vw', height: '100vh', pointerEvents: 'none', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '20px' }}>
      {/* Top Bar: 1. English System HUD + RL Adaptive Tier */}
      <header className="glass-panel" style={{ pointerEvents: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Compass style={{ color: 'var(--accent-gold)' }} size={24} />
          <div>
            <h1 className="glowing-title" style={{ fontSize: '18px', fontWeight: 700 }}>VAK: LINGO QUEST</h1>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{chapterTitle}</p>
          </div>
        </div>

        {/* Dynamic RL Tier Badge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'rgba(168,85,247,0.2)', border: '1px solid rgba(168,85,247,0.4)', padding: '6px 14px', borderRadius: '20px', fontSize: '13px' }}>
          <Zap size={16} color="#c084fc" />
          <span style={{ color: '#c084fc', fontWeight: 700 }}>AI RL Tier: {currentTier}</span>
        </div>

        {/* Quest Objective [EN] */}
        <div style={{ background: 'rgba(255,255,255,0.05)', padding: '6px 16px', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.1)', fontSize: '13px', maxWidth: '400px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          <span style={{ color: 'var(--accent-gold)', fontWeight: 600 }}>QUEST: </span>
          <span>{enText}</span>
        </div>

        {/* Connection Status */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}>
          <Wifi size={16} color={isConnected ? '#4ade80' : '#f87171'} />
          <span style={{ color: isConnected ? '#4ade80' : '#f87171' }}>
            {isConnected ? 'Core Connected' : 'Connecting...'}
          </span>
        </div>
      </header>

      {/* Middle Grid: 2. AI Companion VANI Panel & NPC Dialogue */}
      <div style={{ display: 'grid', gridTemplateColumns: '360px 1fr', gap: '20px', alignItems: 'end', marginBottom: '10px' }}>
        
        {/* AI Companion VANI Panel (TE) */}
        <aside className="glass-panel" style={{ pointerEvents: 'auto', padding: '18px', borderLeft: '4px solid var(--accent-cyan)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={20} color="var(--accent-cyan)" />
              <h3 style={{ fontSize: '15px', color: 'var(--accent-cyan)', fontWeight: 700 }}>
                వాణి (VANI AI Companion)
              </h3>
            </div>
            <span style={{ fontSize: '11px', background: 'rgba(56,189,248,0.2)', color: 'var(--accent-cyan)', padding: '2px 8px', borderRadius: '10px' }}>
              {vaniData?.emotion || 'ACTIVE'}
            </span>
          </div>

          <p style={{ fontSize: '13.5px', lineHeight: '1.6', color: '#e2e8f0', marginBottom: '10px' }}>
            {teText}
          </p>

          {accuracy > 0 && (
            <div style={{ paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
              <span style={{ color: 'var(--accent-gold)' }}>Speech Accuracy:</span>
              <strong style={{ color: '#4ade80' }}>{accuracy}%</strong>
            </div>
          )}

          {rewardSkin && (
            <div style={{ marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11.5px', color: 'var(--accent-purple)' }}>
              <Award size={14} />
              <span>Skin Reward: {rewardSkin}</span>
            </div>
          )}
        </aside>

        {/* 3. Japanese Target NPC Dialogue Console (JA) */}
        <main className="glass-panel" style={{ pointerEvents: 'auto', padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Shield size={18} color="var(--accent-gold)" />
              <strong style={{ color: 'var(--accent-gold)', fontSize: '15px', fontFamily: 'var(--font-cinzel)' }}>
                守護者カイト (Guardian Kaito)
              </strong>
            </div>
            <span style={{ fontSize: '12px', color: 'var(--accent-purple)', background: 'rgba(168,85,247,0.15)', padding: '2px 8px', borderRadius: '4px' }}>
              IPA: {ipaText}
            </span>
          </div>

          <p style={{ fontSize: '17px', lineHeight: '1.5', color: '#fff', fontWeight: 500, marginBottom: '10px' }}>
            {jaText}
          </p>

          {manaGained > 0 && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', background: 'rgba(56,189,248,0.15)', border: '1px solid rgba(56,189,248,0.3)', padding: '4px 12px', borderRadius: '12px', fontSize: '12px', color: 'var(--accent-cyan)' }}>
              <Flame size={14} />
              <span>+{manaGained} Runic Mana Gained!</span>
            </div>
          )}
        </main>
      </div>

      {/* Bottom Bar: Target Voicecasting Practice Bar */}
      <footer className="glass-panel" style={{ pointerEvents: 'auto', padding: '14px 20px' }}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Japanese Voicecast / Incantation (e.g. ひかりをはなた)"
              style={{
                width: '100%',
                background: 'rgba(0,0,0,0.4)',
                border: '1px solid rgba(255,255,255,0.15)',
                padding: '12px 16px 12px 42px',
                borderRadius: '8px',
                color: '#fff',
                fontSize: '15px',
                outline: 'none'
              }}
            />
            <Volume2 size={18} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          </div>

          <button
            type="submit"
            style={{
              background: 'linear-gradient(135deg, var(--accent-gold) 0%, #d97706 100%)',
              border: 'none',
              padding: '12px 24px',
              borderRadius: '8px',
              color: '#000',
              fontWeight: 700,
              fontSize: '14px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: '0 0 15px rgba(246,173,85,0.3)'
            }}
          >
            <Mic size={18} />
            <span>Cast Voice Incantation</span>
          </button>
        </form>
      </footer>
    </div>
  );
}
