/**
 * VAK Global Game State & Event Bus
 * Synchronizes Player Stats, GTA Wanted Heat, Regional Kings Status, Dynamic World Themes, and Poneglyphs.
 */
import { REGIONAL_SKINS, PONEGLYPHS, REGIONAL_KINGS, THE_FIVE_ELDERS, THE_SHADOW_RULER, VANI_GUIDE } from '../config/worldLore';

class GameState {
  constructor() {
    this.listeners = new Set();
    this.state = {
      // Hero Core Stats
      health: 100,
      maxHealth: 100,
      mana: 100,
      maxMana: 100,
      vakResonance: 80, // 0 - 100% Primordial Sound Resonance
      
      // GTA Sandbox Systems
      heatStars: 1, // 0 to 5 Wanted Stars
      heatScore: 18,
      isTrespassing: false,
      activeVehicle: null, // null or { type: 'CYBER_VIMANA', speed: 18 }
      playerPosition: [0, 0, 4],
      
      // Skin & Regional Disguises
      currentSkin: REGIONAL_SKINS[0],
      unlockedSkins: [REGIONAL_SKINS[0].id],

      // World, Regional Kings & Poneglyphs
      poneglyphs: [...PONEGLYPHS],
      regionalKings: [...REGIONAL_KINGS],
      activeTheme: 'SOLAR_DAWN', // 'SOLAR_DAWN', 'TEMPEST_CYAN', 'SHADOW_VOID', 'AI_CUSTOM'
      activeThemeData: null,
      isGeneratingTheme: false,
      
      // Combat & Attack state
      isAttacking: false,
      lastAttackType: null, // 'LIGHT', 'HEAVY', 'VAK_BLAST'
      attackCombo: 0,
      enemiesDefeated: 0,

      // Story & Vani
      currentQuest: {
        title: 'Chapter I: The Awakening at the Dimensional Boundary',
        objectiveEn: 'Venture forth, decrypt the Dawn Poneglyph, and confront the 5 Elders’ enforcers.',
        objectiveTe: 'ఆదిమ ధ్వని శాసనాన్ని ఛేదించి, 5గురు పెద్దల కాపలాదారులను ఎదుర్కొనండి.',
        targetRuneJa: '光を放て (Hikari wo Hanate)'
      },
      vaniDialogue: {
        speaker: VANI_GUIDE.nameTe,
        textTe: 'సాహసికుడా! మీరు ఈ లోకపు సరిహద్దును దాటి వచ్చారు. మీలోని "వాక్" (VAK) శబ్ద శక్తిని మేల్కొలపండి!',
        textEn: 'Traveler! You have crossed the dimensional boundary. Awaken the primal frequency of VAK within you!',
        emotion: 'RESOLUTE'
      },

      // UI States
      isPoneglyphModalOpen: false,
      activePoneglyphToDecipher: null,
      isSkinMenuOpen: false,
      isKingsModalOpen: false
    };
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify() {
    this.listeners.forEach((listener) => listener(this.state));
  }

  getState() {
    return this.state;
  }

  setPlayerPosition(pos) {
    this.state.playerPosition = pos;
  }

  // GTA Heat & Wanted Star Logic
  addHeat(amount) {
    const newScore = Math.min(100, Math.max(0, this.state.heatScore + amount));
    const newStars = Math.min(5, Math.floor(newScore / 20));
    
    this.state = {
      ...this.state,
      heatScore: newScore,
      heatStars: newStars
    };

    if (newStars >= 3) {
      this.state.vaniDialogue = {
        speaker: VANI_GUIDE.nameTe,
        textTe: 'హెచ్చరిక! 5గురు పెద్దల ప్రత్యేక సేనలు మరియు ప్రాంతీయ రాజుల కాపలాదారులు మిమ్మల్ని చుట్టుముడుతున్నారు!',
        textEn: 'WARNING! The 5 Elders’ Inquisitors and Regional Kings’ enforcers are hunting you!',
        emotion: 'ALARMED'
      };
    }
    this.notify();
  }

  clearHeat() {
    this.state = {
      ...this.state,
      heatScore: 0,
      heatStars: 0
    };
    this.notify();
  }

  // Combat actions
  triggerAttack(attackType = 'LIGHT') {
    this.state.isAttacking = true;
    this.state.lastAttackType = attackType;
    this.state.attackCombo = (this.state.attackCombo + 1) % 3;
    
    if (attackType === 'VAK_BLAST') {
      this.state.mana = Math.max(0, this.state.mana - 25);
      this.state.vakResonance = Math.min(100, this.state.vakResonance + 10);
      this.addHeat(10); // High-frequency VAK resonance alerts the 5 Elders!
    } else {
      this.addHeat(2);
    }

    this.notify();

    setTimeout(() => {
      this.state.isAttacking = false;
      this.notify();
    }, 450);
  }

  // Vehicle Hijacking
  toggleVehicle(vehicleType = 'CYBER_VIMANA') {
    if (this.state.activeVehicle) {
      this.state.activeVehicle = null;
    } else {
      this.state.activeVehicle = { type: vehicleType, speed: 20 };
      this.addHeat(15);
    }
    this.notify();
  }

  // Skin Swapping
  swapSkin(skinId) {
    const targetSkin = REGIONAL_SKINS.find((s) => s.id === skinId) || REGIONAL_SKINS[0];
    this.state = {
      ...this.state,
      currentSkin: targetSkin,
      isSkinMenuOpen: false
    };

    // Regional skin disguises can shift the atmospheric tone
    if (targetSkin.id === 'solar_champion') this.state.activeTheme = 'SOLAR_DAWN';
    else if (targetSkin.id === 'tempest_diver') this.state.activeTheme = 'TEMPEST_CYAN';
    else if (targetSkin.id === 'shadow_monarch') this.state.activeTheme = 'SHADOW_VOID';

    this.notify();
  }

  // Regional King Interaction (Alliance vs. Conquest)
  interactWithKing(kingId, action = 'ALIGN') {
    const updatedKings = this.state.regionalKings.map((k) => {
      if (k.id === kingId) {
        return {
          ...k,
          status: action === 'CONQUER' ? 'CONQUERED' : 'ALLIED_WITH_HERO'
        };
      }
      return k;
    });

    this.state = {
      ...this.state,
      regionalKings: updatedKings,
      vakResonance: Math.min(100, this.state.vakResonance + 20)
    };

    this.state.vaniDialogue = {
      speaker: VANI_GUIDE.nameTe,
      textTe: `ప్రాంతీయ రాజుతో నిర్ణయం పూర్తయింది. 5గురు పెద్దల అధికార పట్టు సడలుతోంది!`,
      textEn: `Regional King alignment shifted! The 5 Elders' grip on this realm is breaking!`,
      emotion: 'TRIUMPHANT'
    };

    this.notify();
  }

  // Poneglyph Decryption & World Theme Shifting
  openPoneglyphDecryption(poneglyph) {
    this.state = {
      ...this.state,
      isPoneglyphModalOpen: true,
      activePoneglyphToDecipher: poneglyph
    };
    this.notify();
  }

  closePoneglyphModal() {
    this.state = {
      ...this.state,
      isPoneglyphModalOpen: false,
      activePoneglyphToDecipher: null
    };
    this.notify();
  }

  decipherPoneglyph(poneglyphId) {
    let newTheme = this.state.activeTheme;
    const updated = this.state.poneglyphs.map((p) => {
      if (p.id === poneglyphId) {
        newTheme = p.themeShift;
        return { ...p, deciphered: true };
      }
      return p;
    });

    this.state = {
      ...this.state,
      poneglyphs: updated,
      activeTheme: newTheme,
      isPoneglyphModalOpen: false,
      vakResonance: 100,
      mana: 100,
      heatScore: Math.max(0, this.state.heatScore - 25)
    };

    this.state.vaniDialogue = {
      speaker: VANI_GUIDE.nameTe,
      textTe: `శిలాశాసనం ఛేదించబడింది! 5గురు పెద్దలు దాచిన సత్యం మరియు ఛాయా సార్వభౌముని 3 వరాల రహస్యం తెలిసింది!`,
      textEn: `Poneglyph Decrypted! The cosmic truth of the 5 Elders and the Shadow Ruler's 3 wishes is revealed!`,
      emotion: 'TRIUMPHANT'
    };

    this.notify();
  }

  // AI Dynamic Theme Generation
  async generateCustomTheme(prompt) {
    this.state = {
      ...this.state,
      isGeneratingTheme: true
    };
    this.notify();

    try {
      const res = await fetch('http://localhost:8000/v1/theme/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt })
      });
      
      if (!res.ok) throw new Error('Network response was not ok');
      const themeData = await res.json();
      
      this.state = {
        ...this.state,
        activeTheme: 'AI_CUSTOM',
        activeThemeData: themeData,
        isGeneratingTheme: false
      };
      
      this.state.vaniDialogue = {
        speaker: VANI_GUIDE.nameTe,
        textTe: `కొత్త ప్రపంచ వాతావరణం సృష్టించబడింది!`,
        textEn: `The atmosphere has shifted according to the AI's will!`,
        emotion: 'AWE'
      };
      
    } catch (err) {
      console.error('Failed to generate theme:', err);
      this.state = {
        ...this.state,
        isGeneratingTheme: false
      };
      this.state.vaniDialogue = {
        speaker: VANI_GUIDE.nameTe,
        textTe: `క్షమించండి, కొత్త వాతావరణాన్ని సృష్టించలేకపోయాము.`,
        textEn: `Apologies, the atmospheric shift failed.`,
        emotion: 'SORROW'
      };
    }
    this.notify();
  }
}

export const gameState = new GameState();
