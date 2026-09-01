/**
 * VAK: Core World, 5 Elders, Shadow Ruler, Regional Kings & Poneglyph Lore Config
 */

export const THE_FIVE_ELDERS = [
  {
    id: 'elder_matter',
    title: 'Elder of Matter (పదార్థ అధిపతి)',
    domain: 'Physical Law & Material Creation',
    color: '#eab308',
    decree: 'The physical form must remain unchanged; forbidden knowledge is heresy.'
  },
  {
    id: 'elder_void',
    title: 'Elder of Void (శూన్య అధిపతి)',
    domain: 'Spatial Boundaries & Dimensional Seals',
    color: '#8b5cf6',
    decree: 'The dimensional boundary must hold; the Shadow Ruler must never escape.'
  },
  {
    id: 'elder_time',
    title: 'Elder of Time (కాల అధిపతి)',
    domain: 'Temporal Order & History Suppression',
    color: '#3b82f6',
    decree: 'The past is sealed in Poneglyphs; those who read the ancient sound will be purged.'
  },
  {
    id: 'elder_energy',
    title: 'Elder of Energy (శక్తి అధిపతి)',
    domain: 'Cosmic Radiation & Primal Sound Frequency',
    color: '#ef4444',
    decree: 'The primal sound VAK belongs only to the throne of Order.'
  },
  {
    id: 'elder_law',
    title: 'Elder of Law (ధర్మ అధిపతి)',
    domain: 'Supreme Governance & Enforcement of Curses',
    color: '#10b981',
    decree: 'Every creature is bound by decree; transgression yields celestial execution.'
  }
];

export const THE_SHADOW_RULER = {
  name: 'The Shadow Ruler (ఛాయా సార్వభౌముడు)',
  domain: 'The Cursed Obsidian Island',
  themeColor: '#7c3aed',
  auraGlow: '#c084fc',
  backstory: 'The fallen sovereign who demanded 3 cosmic wishes from the Primordial Source and was cursed by the 5 Elders.',
  threeWishes: [
    { wish: '1. The Unbound Sound', effect: 'Direct communion with the primordial frequency of VAK without the Elders’ filter.' },
    { wish: '2. The Eternal Shroud', effect: 'Absolute immunity to the physical and temporal laws of the 5 Elders.' },
    { wish: '3. The Sovereign Domain', effect: 'Creation of a dimensional rift realm where the Ruler commands reality.' }
  ],
  curse: 'Bound to the isolated Cursed Island by spatial dimensional rifts. His dark power bleeds into the world through rifts that corrupt wandering souls.'
};

export const REGIONAL_KINGS = [
  {
    id: 'king_solar',
    name: 'King Ignis of the Solar Reach (సూర్య మండల రాజు)',
    region: 'Solaria Highlands (High-Tech Golden Spires)',
    themeColor: '#f59e0b',
    status: 'ALLIED_WITH_ELDERS',
    combatStyle: 'Solar Blade & Radiance Blast',
    dialogue: 'The Elders grant us light and order. You speak the forbidden tongue at your own peril!',
    conquestReward: 'Solar Aegis Crest & Radiant Speed'
  },
  {
    id: 'king_tempest',
    name: 'King Vaelen of the Storm Abyss (వాయు అగాధ రాజు)',
    region: 'Tempest Isles & Sea Trenches',
    themeColor: '#06b6d4',
    status: 'NEUTRAL_MERCENARY',
    combatStyle: 'Hydro-Lightning Spear & Rift Dash',
    dialogue: 'Power belongs to those who survive the storm. Prove your VAK resonance, traveler.',
    conquestReward: 'Abyssal Trident & Hydro-Shield'
  },
  {
    id: 'king_obsidian',
    name: 'Warlord Malakor of the Iron Bastion (ఉక్కు కోట అధిపతి)',
    region: 'Obsidian Iron Crags',
    themeColor: '#e11d48',
    status: 'REBEL_WARLORD',
    combatStyle: 'Heavy Iron Cleaver & Seismic Quake',
    dialogue: 'The 5 Elders are tyrants! If you hold the Poneglyph key, we shall shatter their thrones together.',
    conquestReward: 'Titan Greatshield & Earth Resonance'
  }
];

export const VANI_GUIDE = {
  nameTe: 'వాణి (VANI Oracle)',
  nameEn: 'VANI - Ancient Companion & Relic Guide',
  lore: 'An ethereal companion born from the original frequency of VAK. Her memory was fractured when the 5 Elders shattered the ancient civilization. By finding and decrypting Poneglyphs with the Hero, her true divine memory is restored.',
  role: 'Translates Poneglyphs into Telugu native insights, warns the Hero of Elders’ enforcers, and guides the player through regional alliances.'
};

export const PONEGLYPHS = [
  {
    id: 'poneglyph_solaria',
    name: 'Poneglyph of the Dawn (ఉషోదయ శిలాశాసనం)',
    location: [-7, 0, -10],
    zone: 'Solaria Highlands',
    runeTextJa: '光を放て (Hikari wo Hanate)',
    runeTextTe: 'కాంతిని విరజిమ్ముము',
    decryptionFrequency: '432 Hz - Frequency of Creation',
    themeShift: 'SOLAR_DAWN',
    color: '#00f0ff',
    deciphered: false,
    loreFragment: 'Before the 5 Elders seized world order, all kingdoms shared one unified tongue: VAK.'
  },
  {
    id: 'poneglyph_tempest',
    name: 'Poneglyph of the Abyss (తుఫాను శిలాశాసనం)',
    location: [-28, 0, 16],
    zone: 'Tempest Isles',
    runeTextJa: '嵐の声を聴け (Arashi no Koe wo Kike)',
    runeTextTe: 'తుఫాను నిశ్శబ్ద గర్జనను ఆలకించుము',
    decryptionFrequency: '528 Hz - Frequency of Transformation',
    themeShift: 'TEMPEST_CYAN',
    color: '#06b6d4',
    deciphered: false,
    loreFragment: 'The Shadow Ruler’s 3 wishes were not for malice, but to free humanity from the Elders’ mind suppression.'
  },
  {
    id: 'poneglyph_shadow',
    name: 'Poneglyph of the Exiled Sovereign (ఛాయా శిలాశాసనం)',
    location: [28, 0, 22],
    zone: 'Cursed Shadow Island Rift',
    runeTextJa: '闇を払い真実を示せ (Yami wo Harai Shinjitsu wo Shimese)',
    runeTextTe: 'చీకటిని చీల్చి సత్యమును ప్రదర్శించుము',
    decryptionFrequency: '963 Hz - Frequency of Divine Awakening',
    themeShift: 'SHADOW_VOID',
    color: '#a855f7',
    deciphered: false,
    loreFragment: 'To restore balance, the Hero must confront the Regional Kings and shatter the 5 Elders’ dimensional seals.'
  }
];

export const REGIONAL_SKINS = [
  {
    id: 'hero_awakened',
    name: 'Awakened Vagabond',
    titleTe: 'మేల్కొన్న యోధుడు',
    region: 'Dimensional Entry Boundary',
    primaryColor: '#38bdf8',
    auraColor: '#7dd3fc',
    capeColor: '#0369a1',
    description: 'Initial tunic infused with raw dimensional boundary energy.',
    buff: 'Balanced Stats & Initial Vak Resonance'
  },
  {
    id: 'solar_champion',
    name: 'Solar King’s Vanguard',
    titleTe: 'సూర్య మండల సైన్యాధ్యక్షుడు',
    region: 'Solaria Highlands',
    primaryColor: '#f59e0b',
    auraColor: '#fbbf24',
    capeColor: '#b45309',
    description: 'Gold-alloy armor worn by elite knights of King Ignis.',
    buff: '+30% Melee Slash & Solar Light Burst'
  },
  {
    id: 'tempest_diver',
    name: 'Abyssal Storm Infiltrator',
    titleTe: 'తుఫాను యోధుడు',
    region: 'Tempest Isles',
    primaryColor: '#06b6d4',
    auraColor: '#22d3ee',
    capeColor: '#0e7490',
    description: 'Hydro-kinetic nanotech suit worn to navigate high-pressure ocean rifts.',
    buff: '+40% Movement Speed & Rapid Evade'
  },
  {
    id: 'shadow_monarch',
    name: 'Shadow Ruler’s Emissary',
    titleTe: 'ఛాయా సార్వభౌమ అవతారము',
    region: 'Cursed Shadow Island',
    primaryColor: '#7c3aed',
    auraColor: '#c084fc',
    capeColor: '#3b0764',
    description: 'Obsidian void shroud woven from the 3 cosmic wishes of the Shadow Ruler.',
    buff: '+60% Vak Blast Radius & Rift Teleport'
  }
];
