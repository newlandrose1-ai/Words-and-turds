import {
  Competitor,
  DietModifier,
  LadderNode,
  StageConfig,
  PoopQualityTier,
  QualityAchievement,
  GameMode,
  SnipRecord,
  MealComponent,
  MealSelection,
  ComposedMealProfile,
  PlayerSkin,
  PlayerSkinId
} from '../types/game';

const clampStat = (val: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Number(val.toFixed(2))));

export const PLAYER_SKINS: PlayerSkin[] = [
  {
    id: 'big_pete',
    name: 'Big Pete',
    age: 45,
    demographic: 'White Male, 45',
    bio: 'Known for dropping massive turds and having a gaping hole, will fart around anyone with zero shame or self awareness.',
    skinDifference: 'Hair on Ass Cheeks',
    accentHex: '#d97706',
    skinTonePreview: ['#fff5eb', '#fed7aa', '#ea580c']
  },
  {
    id: 'ol_nancy',
    name: 'Ol’ Nancy',
    age: 89,
    demographic: 'White Female, 89',
    bio: "Known for eating exclusively at the local shopping mall food court. She also drinks from the Mall's public toilet sinks to save money on her water bill.",
    skinDifference: 'Wrinkles on Ass Cheeks',
    accentHex: '#a8a29e',
    skinTonePreview: ['#fff7f0', '#f5d5c0', '#d88c6c']
  },
  {
    id: 'bubba_joe',
    name: 'Bubba Joe',
    age: 55,
    demographic: 'Black Male, 55',
    bio: 'Plays Saxophone very well and always takes a book to the toilet, the smell of his excrement always wafts and lingers throughout the house as if it had a mind of its own.',
    skinDifference: 'Wrinkles & Brown Skinned Ass Cheeks',
    accentHex: '#92400e',
    skinTonePreview: ['#c68b63', '#9a5f3d', '#5e3219']
  },
  {
    id: 'tina_mae',
    name: 'Tina-Mae',
    age: 32,
    demographic: 'White Female, 32',
    bio: 'Uses a mobility scooter exclusively, even sleeps in it. She also collects anime stickers and always has a can of cheese-whip close by.',
    skinDifference: 'Flab on Ass Cheeks',
    accentHex: '#ec4899',
    skinTonePreview: ['#fff5eb', '#fed7aa', '#f4976c']
  },
  {
    id: 'pride_percy',
    name: 'Pride Month Percy',
    age: 34,
    demographic: 'Pride Float Captain, 34',
    bio: "Percy works hard and plays harder, can often be found on a street float promoting his love life every weekend 7am - 4pm. He's the one with the megaphone.",
    skinDifference: 'Rainbow Undies & Hanging Condom',
    accentHex: '#ec4899',
    skinTonePreview: ['#fff5eb', '#f7c8ad', '#ec4899']
  },
  {
    id: 'norman_nomad',
    name: 'Norman the Nomad',
    age: 52,
    demographic: 'Street Wanderer, 52',
    bio: 'He may be homeless, he may be scruffy but on the inside he’s probably an okay kind of guy, his only flaw is his yeasty stench which clings onto most surfaces he walks past.',
    skinDifference: 'Warts & Shit Stain on Cheeks',
    accentHex: '#84735e',
    skinTonePreview: ['#f5e0ce', '#e2b89a', '#6b4226']
  },
  {
    id: 'jen_and_jan',
    name: 'Jen & Jan',
    age: 28,
    demographic: 'Conjoined Twins, 28',
    bio: 'Joined at the hip with two separate arses. Jen handles every ounce of heavy pushing at center stage while Jan’s smaller tilted twin backside just hangs along at a weird angle.',
    skinDifference: 'Two Arses · Smaller Twin Angled Right',
    accentHex: '#ec4899',
    skinTonePreview: ['#fff2e8', '#f7c5ab', '#ec4899']
  },
  {
    id: 'fat_jackson',
    name: 'Fat Jackson',
    age: 49,
    demographic: 'Heavyweight Regular, 49',
    bio: 'Orders double platters from every mall stall at once. His colossal cheeks sag down in a heavy muffin fold that wraps beneath and nearly engulfs the entire toilet seat.',
    skinDifference: 'Massive Muffin Ass Engulfing Seat',
    accentHex: '#d97706',
    skinTonePreview: ['#fff1e4', '#f4c0a0', '#d18868']
  },
  {
    id: 'guy_manson',
    name: 'Guy Manson',
    age: 37,
    demographic: '“Totally Normal Human”, 37',
    bio: 'A grey alien wearing a crooked cardboard human face mask and only a t-shirt—leaving his distinctly green, crater-dimpled non-human bum out in the open.',
    skinDifference: 'Green Alien Bum · Crater Dimples',
    accentHex: '#65a30d',
    skinTonePreview: ['#d6f0a8', '#8bc462', '#4d7c0f']
  }
];

export const DEFAULT_PLAYER_SKIN_ID: PlayerSkinId = 'big_pete';

export function getPlayerSkin(id?: string): PlayerSkin {
  return PLAYER_SKINS.find((s) => s.id === id) || PLAYER_SKINS[0];
}

export function loadSavedPlayerSkin(): PlayerSkinId {
  try {
    const saved = localStorage.getItem('msa_player_skin');
    if (saved && PLAYER_SKINS.some((s) => s.id === saved)) {
      return saved as PlayerSkinId;
    }
  } catch {
    // ignore
  }
  return DEFAULT_PLAYER_SKIN_ID;
}

export function savePlayerSkin(skinId: PlayerSkinId): void {
  try {
    localStorage.setItem('msa_player_skin', skinId);
  } catch {
    // ignore
  }
}

export const MEAL_MAINS: MealComponent[] = [
  {
    id: 'oat_brioche',
    name: 'Honey Oat & Berry Brioche',
    shortName: 'Oat Brioche',
    category: 'main',
    visualDescription: 'Warm bakery brioche glazed with toasted oats and jammy berries.',
    poopTraitLabel: 'Mahogany Loaf · Precision',
    poopContribution: 'Warm mahogany log studded with rolled oat crumbs and berry pockets.',
    specialTrait: 'Surgical Poise: +35% grade gain, +16% tensile grip & -14% strain rise.',
    accentHex: '#b45309',
    specimenColors: ['#9a5b25', '#7c4316', '#431e07'],
    effects: {
      pushSpeedMult: 0.96,
      tensileStrengthMult: 1.16,
      tensionRiseMult: 0.86,
      bonusWeightMult: 1.0,
      girthScale: 1.0,
      qualityGainMult: 1.35,
      scoreMult: 1.04
    }
  },
  {
    id: 'ghost_burrito',
    name: 'Ghost Pepper Bakery Wrap',
    shortName: 'Ghost Wrap',
    category: 'main',
    visualDescription: 'Charred foil wrap stuffed with blistering chili pulp and spiced beans.',
    poopTraitLabel: 'Scorched Crimson · Turbo',
    poopContribution: 'Deep crimson-brick log laced with seared pepper pulp & seeds.',
    specialTrait: 'Capsaicin Overdrive: +44% push rate & +22% score; -16% grip & +10% drop risk.',
    accentHex: '#dc2626',
    specimenColors: ['#dc2626', '#991b1b', '#450a0a'],
    effects: {
      pushSpeedMult: 1.44,
      tensileStrengthMult: 0.84,
      tensionRiseMult: 1.28,
      bonusWeightMult: 1.14,
      girthScale: 0.95,
      qualityGainMult: 1.06,
      slapRiskMod: 10,
      slapBonusMult: 1.15,
      scoreMult: 1.22
    }
  },
  {
    id: 'rye_braid',
    name: 'Braided Rye & Herb Melt',
    shortName: 'Rye Braid',
    category: 'main',
    visualDescription: 'Thick braided dark sourdough pressed with greens and flax fiber.',
    poopTraitLabel: 'Olive-Bronze · Iron Braid',
    poopContribution: 'Thick olive-earth reinforced cable woven with dark herb fibers.',
    specialTrait: 'Unbreakable Braid: +55% snap grip, +22% girth & -24% strain rise; -14% speed.',
    accentHex: '#4d7c0f',
    specimenColors: ['#65a30d', '#5c4d23', '#362d12'],
    effects: {
      pushSpeedMult: 0.86,
      tensileStrengthMult: 1.55,
      tensionRiseMult: 0.76,
      bonusWeightMult: 1.24,
      girthScale: 1.22,
      slapRiskMod: -10,
      scoreMult: 1.06
    }
  },
  {
    id: 'chili_mac',
    name: 'Loaded Chili Mac Bun',
    shortName: 'Chili Mac Bun',
    category: 'main',
    visualDescription: 'Hollowed crusty loaf packed with sharp cheddar and beef chili.',
    poopTraitLabel: 'Molten Ochre · Heavy Anchor',
    poopContribution: 'Heavy cheddar-ochre boulder log packed with dark chili beef chunks.',
    specialTrait: 'Anchor Colossus: +52% density mass, +18% girth & +35% slap jackpot; -12% speed.',
    accentHex: '#d97706',
    specimenColors: ['#eab308', '#b45309', '#65350c'],
    effects: {
      pushSpeedMult: 0.88,
      tensileStrengthMult: 1.14,
      tensionRiseMult: 1.1,
      bonusWeightMult: 1.52,
      girthScale: 1.18,
      slapRiskMod: 6,
      slapBonusMult: 1.35,
      scoreMult: 1.1
    }
  }
];

export const MEAL_DRINKS: MealComponent[] = [
  {
    id: 'prune_fizz',
    name: 'Sparkling Prune Seltzer',
    shortName: 'Prune Fizz',
    category: 'drink',
    visualDescription: 'Cold diner bottle fizzing with plum soda and citrus peel.',
    poopTraitLabel: 'Fizz Bubbles · Gas Thrust',
    poopContribution: 'Sprinkles rising carbonation bubbles across a glossy plum sheen.',
    specialTrait: 'Gaseous Polish: +50% Fart relief, +24% cool vent & +22% grade gain.',
    accentHex: '#0284c7',
    specimenColors: ['#7c2d12', '#581c87', '#3b0764'],
    effects: {
      pushSpeedMult: 1.06,
      cooldownMult: 1.24,
      fartVentMult: 1.5,
      qualityGainMult: 1.22,
      tensileStrengthMult: 0.98
    }
  },
  {
    id: 'triple_espresso',
    name: 'Triple Espresso Shot',
    shortName: 'Espresso Shot',
    category: 'drink',
    visualDescription: 'Cracked porcelain cup of black roast topped with thick amber crema.',
    poopTraitLabel: 'Crema Swirls · Hyper Vent',
    poopContribution: 'Paints caramel crema marbling swirls and glossy espresso lacquer.',
    specialTrait: 'Hyper Venting: +65% cheek cooldown, +40% Fart relief & +18% speed; +10% strain.',
    accentHex: '#92400e',
    specimenColors: ['#78350f', '#451a03', '#1c1917'],
    effects: {
      pushSpeedMult: 1.18,
      tensionRiseMult: 1.1,
      cooldownMult: 1.65,
      fartVentMult: 1.4,
      qualityGainMult: 1.08,
      scoreMult: 1.08
    }
  },
  {
    id: 'chili_cooler',
    name: 'Scoville Fire Tonic',
    shortName: 'Fire Tonic',
    category: 'drink',
    visualDescription: 'Glass bottle of crimson pepper-lime tonic with suspended chili seeds.',
    poopTraitLabel: 'Heat Wisps · Spice Surge',
    poopContribution: 'Adds a crimson sheen and rising spicy steam wisps under strain.',
    specialTrait: 'Spice Jackpot: +18% push rate, +25% slap payout & +14% score; +8% drop risk.',
    accentHex: '#ef4444',
    specimenColors: ['#ef4444', '#b91c1c', '#7f1d1d'],
    effects: {
      pushSpeedMult: 1.18,
      tensileStrengthMult: 0.94,
      tensionRiseMult: 1.14,
      slapRiskMod: 8,
      slapBonusMult: 1.25,
      scoreMult: 1.14
    }
  },
  {
    id: 'blue_slushie',
    name: 'Electric Blue Slushie',
    shortName: 'Blue Slushie',
    category: 'drink',
    visualDescription: 'Frosted convenience dome cup overflowing with icy blue raspberry slush.',
    poopTraitLabel: 'Icy Cyan Glaze · Cryo Lock',
    poopContribution: 'Wraps the log in cool sky-cyan glaze streaks and crisp frost glints.',
    specialTrait: 'Cryo Lock: -22% strain rise, +50% cooldown, +18% snap grip & -8% drop risk.',
    accentHex: '#0284c7',
    specimenColors: ['#38bdf8', '#0284c7', '#0c4a6e'],
    effects: {
      pushSpeedMult: 1.04,
      tensionRiseMult: 0.78,
      tensileStrengthMult: 1.18,
      cooldownMult: 1.5,
      fartVentMult: 1.2,
      slapRiskMod: -8,
      qualityGainMult: 1.12
    }
  }
];

export const MEAL_SIDES: MealComponent[] = [
  {
    id: 'corn_cup',
    name: 'Buttered Sweet Corn Cup',
    shortName: 'Sweet Corn',
    category: 'side',
    visualDescription: 'Street-cart paper cup heaped with glazed yellow sweet corn kernels.',
    poopTraitLabel: 'Whole Corn Kernels',
    poopContribution: 'Studs bright golden corn kernels visibly down the entire log.',
    specialTrait: 'Precision Polish: +22% grade gain, +8% snap grip & -8% drop risk.',
    accentHex: '#eab308',
    specimenColors: ['#facc15', '#eab308', '#a16207'],
    effects: {
      tensileStrengthMult: 1.08,
      qualityGainMult: 1.22,
      bonusWeightMult: 1.06,
      slapRiskMod: -8
    }
  },
  {
    id: 'chili_crisps',
    name: 'Blistered Chili Crisps',
    shortName: 'Chili Crisps',
    category: 'side',
    visualDescription: 'Wax paper boat of fried red chili skins and toasted pepper seeds.',
    poopTraitLabel: 'Red Chili Skins',
    poopContribution: 'Embeds unmistakable crimson curled chili skins & pepper seeds.',
    specialTrait: 'Daredevil Flakes: +14% push rate, +28% slap payout & +12% score; +10% drop risk.',
    accentHex: '#dc2626',
    specimenColors: ['#ef4444', '#dc2626', '#7f1d1d'],
    effects: {
      pushSpeedMult: 1.14,
      slapRiskMod: 10,
      slapBonusMult: 1.28,
      scoreMult: 1.12
    }
  },
  {
    id: 'mac_cup',
    name: 'Elbow Mac & Crunch Cup',
    shortName: 'Mac Cup',
    category: 'side',
    visualDescription: 'Paper tray of creamy elbow macaroni topped with crushed crackers.',
    poopTraitLabel: 'Curved Elbow Macaroni',
    poopContribution: 'Packs curved yellow elbow macaroni loops protruding along the surface.',
    specialTrait: 'Chunky Bulk: +28% gram weight, +12% girth & +22% slap payout; -8% speed.',
    accentHex: '#d97706',
    specimenColors: ['#fef08a', '#f59e0b', '#a16207'],
    effects: {
      pushSpeedMult: 0.92,
      bonusWeightMult: 1.28,
      girthScale: 1.12,
      slapBonusMult: 1.22
    }
  },
  {
    id: 'oat_seeds',
    name: 'Toasted Oat & Flax Cluster',
    shortName: 'Oat Cluster',
    category: 'side',
    visualDescription: 'Bakery parchment twist of crunchy toasted wheat, oats, and flax.',
    poopTraitLabel: 'Wheat Strands & Flax',
    poopContribution: 'Laces golden straw-wheat strands, oat flakes & dark seeds inside.',
    specialTrait: 'Reinforced Binder: +26% snap grip, -16% strain rise, +18% cool vent & -10% drop risk.',
    accentHex: '#84cc16',
    specimenColors: ['#fde68a', '#84cc16', '#4d7c0f'],
    effects: {
      tensileStrengthMult: 1.26,
      tensionRiseMult: 0.84,
      cooldownMult: 1.18,
      slapRiskMod: -10
    }
  }
];

export const DEFAULT_MEAL_SELECTION: MealSelection = {
  mainId: 'oat_brioche',
  drinkId: 'prune_fizz',
  sideId: 'corn_cup'
};

export function migrateLegacyDietToMeal(legacyDietId?: string): MealSelection {
  switch (legacyDietId) {
    case 'ghost_pepper':
      return { mainId: 'ghost_burrito', drinkId: 'chili_cooler', sideId: 'chili_crisps' };
    case 'mega_fiber':
      return { mainId: 'rye_braid', drinkId: 'blue_slushie', sideId: 'oat_seeds' };
    case 'triple_espresso':
      return { mainId: 'ghost_burrito', drinkId: 'triple_espresso', sideId: 'chili_crisps' };
    case 'cheesy_curry':
      return { mainId: 'chili_mac', drinkId: 'prune_fizz', sideId: 'mac_cup' };
    case 'balanced':
    default:
      return { ...DEFAULT_MEAL_SELECTION };
  }
}

const LEGACY_MAIN_ALIAS: Record<string, string> = {
  espresso_bun: 'ghost_burrito',
  double_burger: 'chili_mac',
  truffle_melt: 'oat_brioche',
  squid_dog: 'ghost_burrito'
};

const LEGACY_DRINK_ALIAS: Record<string, string> = {
  chia_shake: 'blue_slushie',
  cheddar_malt: 'prune_fizz',
  boba_milk_tea: 'prune_fizz',
  garlic_ramen: 'triple_espresso'
};

const LEGACY_SIDE_ALIAS: Record<string, string> = {
  crumble_tots: 'chili_crisps',
  popcorn_bucket: 'corn_cup',
  sesame_fries: 'chili_crisps',
  pickle_rings: 'mac_cup'
};

export function normalizeMealSelection(raw?: Partial<MealSelection> | null): MealSelection {
  const mappedMain = raw?.mainId ? LEGACY_MAIN_ALIAS[raw.mainId] || raw.mainId : undefined;
  const mappedDrink = raw?.drinkId ? LEGACY_DRINK_ALIAS[raw.drinkId] || raw.drinkId : undefined;
  const mappedSide = raw?.sideId ? LEGACY_SIDE_ALIAS[raw.sideId] || raw.sideId : undefined;

  const validMain = MEAL_MAINS.some((m) => m.id === mappedMain) ? mappedMain! : DEFAULT_MEAL_SELECTION.mainId;
  const validDrink = MEAL_DRINKS.some((d) => d.id === mappedDrink) ? mappedDrink! : DEFAULT_MEAL_SELECTION.drinkId;
  const validSide = MEAL_SIDES.some((s) => s.id === mappedSide) ? mappedSide! : DEFAULT_MEAL_SELECTION.sideId;
  return { mainId: validMain, drinkId: validDrink, sideId: validSide };
}

export function loadSavedMealSelection(): MealSelection {
  try {
    const saved = localStorage.getItem('msa_meal_profile');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        return normalizeMealSelection(parsed);
      }
    }
    const legacy = localStorage.getItem('msa_selected_diet');
    if (legacy) {
      return migrateLegacyDietToMeal(legacy);
    }
  } catch {
    // ignore storage failures
  }
  return { ...DEFAULT_MEAL_SELECTION };
}

export function saveMealSelection(selection: MealSelection): void {
  try {
    localStorage.setItem('msa_meal_profile', JSON.stringify(selection));
  } catch {
    // ignore storage failures
  }
}

function getBuildArchetype(main: MealComponent, drink: MealComponent, side: MealComponent): {
  archetype: string;
  bestFor: string;
} {
  const speed = (main.effects.pushSpeedMult ?? 1) * (drink.effects.pushSpeedMult ?? 1) * (side.effects.pushSpeedMult ?? 1);
  const grip = (main.effects.tensileStrengthMult ?? 1) * (drink.effects.tensileStrengthMult ?? 1) * (side.effects.tensileStrengthMult ?? 1);
  const mass = (main.effects.bonusWeightMult ?? 1) * (drink.effects.bonusWeightMult ?? 1) * (side.effects.bonusWeightMult ?? 1);
  const slap = (main.effects.slapBonusMult ?? 1) * (drink.effects.slapBonusMult ?? 1) * (side.effects.slapBonusMult ?? 1);
  const cool = (main.effects.cooldownMult ?? 1) * (drink.effects.cooldownMult ?? 1) * (side.effects.cooldownMult ?? 1);
  const qual = (main.effects.qualityGainMult ?? 1) * (drink.effects.qualityGainMult ?? 1) * (side.effects.qualityGainMult ?? 1);

  if (speed >= 1.45) {
    return { archetype: 'SCORCHED EXPRESS', bestFor: 'High-Risk Speedrun & Points' };
  }
  if (grip >= 1.55) {
    return { archetype: 'IRON BRAID BUILD', bestFor: 'Deep Tournament Length' };
  }
  if (mass >= 1.55) {
    return { archetype: 'HEAVYWEIGHT COMBO', bestFor: 'Mass & Slap Jackpots' };
  }
  if (cool >= 1.65) {
    return { archetype: 'CRYO ROAST RHYTHM', bestFor: 'Burst Pumping & Venting' };
  }
  if (slap >= 1.38) {
    return { archetype: 'DAREDEVIL TRAY', bestFor: 'Bum Smack Gambles' };
  }
  if (qual >= 1.42) {
    return { archetype: 'SURGICAL SNIPER', bestFor: 'Top 10% Gold & Precision' };
  }
  return { archetype: 'HOUSE COUNTER COMBO', bestFor: 'Balanced All-Rounder' };
}

export function composeMealProfile(selection: MealSelection): ComposedMealProfile {
  const norm = normalizeMealSelection(selection);
  const main = MEAL_MAINS.find((m) => m.id === norm.mainId) || MEAL_MAINS[0];
  const drink = MEAL_DRINKS.find((d) => d.id === norm.drinkId) || MEAL_DRINKS[0];
  const side = MEAL_SIDES.find((s) => s.id === norm.sideId) || MEAL_SIDES[0];

  const mult = (key: keyof NonNullable<MealComponent['effects']>) =>
    (main.effects[key] ?? 1) * (drink.effects[key] ?? 1) * (side.effects[key] ?? 1);

  const pushSpeedMult = clampStat(mult('pushSpeedMult'), 0.78, 1.62);
  const tensileStrengthMult = clampStat(mult('tensileStrengthMult'), 0.75, 1.78);
  const tensionRiseMult = clampStat(mult('tensionRiseMult'), 0.65, 1.52);
  const cooldownMult = clampStat(mult('cooldownMult'), 0.85, 2.05);
  const fartVentMult = clampStat(mult('fartVentMult'), 0.9, 1.85);
  const bonusWeightMult = clampStat(mult('bonusWeightMult'), 0.85, 1.82);
  const girthScale = clampStat(mult('girthScale'), 0.9, 1.32);
  const qualityGainMult = clampStat(mult('qualityGainMult'), 0.9, 1.65);
  const slapRiskMod = Math.max(
    -18,
    Math.min(26, Math.round((main.effects.slapRiskMod ?? 0) + (drink.effects.slapRiskMod ?? 0) + (side.effects.slapRiskMod ?? 0)))
  );
  const slapBonusMult = clampStat(mult('slapBonusMult'), 0.9, 1.65);
  const scoreMult = clampStat(mult('scoreMult'), 0.95, 1.34);

  const { archetype, bestFor } = getBuildArchetype(main, drink, side);
  const combinedName = `${main.shortName} · ${drink.shortName} · ${side.shortName}`;

  const pros: string[] = [];
  if (pushSpeedMult >= 1.12) pros.push(`${pushSpeedMult}x speed`);
  if (tensileStrengthMult >= 1.15) pros.push(`${tensileStrengthMult}x grip`);
  if (bonusWeightMult >= 1.15) pros.push(`${bonusWeightMult}x mass`);
  if (cooldownMult >= 1.25) pros.push(`${cooldownMult}x cool`);
  if (slapBonusMult >= 1.15) pros.push(`${slapBonusMult}x slap`);
  if (scoreMult >= 1.08) pros.push(`${scoreMult}x score`);
  if (qualityGainMult >= 1.18) pros.push(`${qualityGainMult}x quality`);
  if (pros.length === 0) pros.push('Balanced flow');

  const tradeOffs: string[] = [];
  if (tensionRiseMult >= 1.14) tradeOffs.push(`+${Math.round((tensionRiseMult - 1) * 100)}% strain rise`);
  if (tensileStrengthMult <= 0.92) tradeOffs.push(`-${Math.round((1 - tensileStrengthMult) * 100)}% grip`);
  if (pushSpeedMult <= 0.92) tradeOffs.push(`-${Math.round((1 - pushSpeedMult) * 100)}% speed`);
  if (slapRiskMod > 0) tradeOffs.push(`+${slapRiskMod}% slap risk`);
  if (slapRiskMod < 0) tradeOffs.push(`${slapRiskMod}% slap risk`);

  const perkSummary = pros.slice(0, 3).join(' · ');
  const tradeOffSummary = tradeOffs.length > 0 ? tradeOffs.join(' · ') : 'Even handling, no harsh penalty';

  return {
    id: `${main.id}+${drink.id}+${side.id}`,
    name: combinedName,
    icon: '',
    rpgClass: `${main.shortName} + ${side.shortName}`,
    rpgArchetype: archetype,
    signaturePassive: `${main.shortName} (${main.poopTraitLabel}) + ${drink.shortName} (${drink.poopTraitLabel}) + ${side.shortName} (${side.poopTraitLabel})`,
    accentHex: main.accentHex,
    specimenColors: main.specimenColors,
    tagline: perkSummary,
    bestFor,
    perkSummary,
    pushSpeedMult,
    tensileStrengthMult,
    tensionRiseMult,
    cooldownMult,
    fartVentMult,
    bonusWeightMult,
    girthScale,
    qualityGainMult,
    slapRiskMod,
    slapBonusMult,
    scoreMult,
    description: `${main.poopContribution} ${drink.poopContribution} ${side.poopContribution}`,
    visualVariantLabel: `${main.poopTraitLabel} · ${side.poopTraitLabel}`,
    visualCue: `${main.poopContribution} ${drink.poopContribution} ${side.poopContribution}`,
    selection: norm,
    main,
    drink,
    side,
    poopTraits: {
      baseLook: main.poopContribution,
      finishLook: drink.poopContribution,
      contentsLook: side.poopContribution
    },
    tradeOffSummary
  };
}

export const DIET_MODIFIERS: DietModifier[] = [
  composeMealProfile(migrateLegacyDietToMeal('balanced')),
  composeMealProfile(migrateLegacyDietToMeal('ghost_pepper')),
  composeMealProfile(migrateLegacyDietToMeal('mega_fiber')),
  composeMealProfile(migrateLegacyDietToMeal('triple_espresso')),
  composeMealProfile(migrateLegacyDietToMeal('cheesy_curry'))
];

export const ALL_COMPETITORS: Record<string, Competitor> = {
  big_tony: {
    id: 'big_tony',
    name: 'Big Tony',
    title: 'Grease Pit Heavyweight',
    avatarEmoji: '🥩',
    stallNumber: 2,
    personality: 'perfectionist',
    styleTag: 'Beefy Anchor Log',
    mealSelection: { mainId: 'chili_mac', drinkId: 'prune_fizz', sideId: 'mac_cup' },
    poopBuildName: 'Beefy Anchor Log',
    poopTraitBrief: 'Molten ochre anchor & elbow macaroni loops. Thick girth and heavy steady pace.',
    targetLength: 27,
    pushSpeed: 2.65,
    tensileLimit: 37,
    currentLength: 0,
    currentWeight: 0,
    tension: 0,
    status: 'ready',
    score: 0,
    dialogue: "Double-patty density! Clean cuts only in Stall W1, pal."
  },
  taco_chad: {
    id: 'taco_chad',
    name: 'Taco Chad',
    title: 'Midnight Salsa Sprinter',
    avatarEmoji: '🌮',
    stallNumber: 2,
    personality: 'greedy',
    styleTag: 'Scorched Salsa Bolt',
    mealSelection: { mainId: 'ghost_burrito', drinkId: 'chili_cooler', sideId: 'chili_crisps' },
    poopBuildName: 'Scorched Salsa Bolt',
    poopTraitBrief: 'Crimson chili skins & fiery glaze. Rockets down fast, but risks snapping at high tension.',
    targetLength: 30,
    pushSpeed: 3.45,
    tensileLimit: 36,
    currentLength: 0,
    currentWeight: 0,
    tension: 0,
    status: 'ready',
    score: 0,
    dialogue: "Ghost peppers straight to the porcelain! Watch this 3 AM sprint!"
  },
  chef_rigatoni: {
    id: 'chef_rigatoni',
    name: 'Chef Rigatoni',
    title: 'Four-Cheese Enforcer',
    avatarEmoji: '🍝',
    stallNumber: 2,
    personality: 'steady',
    styleTag: 'Four-Cheese Mortar',
    mealSelection: { mainId: 'chili_mac', drinkId: 'triple_espresso', sideId: 'mac_cup' },
    poopBuildName: 'Four-Cheese Mortar',
    poopTraitBrief: 'Molten ochre log packed with curved elbow macaroni & crema swirls.',
    targetLength: 32,
    pushSpeed: 2.55,
    tensileLimit: 45,
    currentLength: 0,
    currentWeight: 0,
    tension: 0,
    status: 'ready',
    score: 0,
    dialogue: "Al-dente elbows & double cheddar! Match this gram density if you dare!"
  },
  gamer_jax: {
    id: 'gamer_jax',
    name: 'Gamer Jax',
    title: 'Slushie Speedrunner',
    avatarEmoji: '🎮',
    stallNumber: 2,
    personality: 'reckless',
    styleTag: 'Neon Voltage Tube',
    mealSelection: { mainId: 'ghost_burrito', drinkId: 'blue_slushie', sideId: 'chili_crisps' },
    poopBuildName: 'Neon Voltage Tube',
    poopTraitBrief: 'Blistering crimson bolt cooled with icy cyan slushie glaze. Blistering speed!',
    targetLength: 35,
    pushSpeed: 3.8,
    tensileLimit: 40,
    currentLength: 0,
    currentWeight: 0,
    tension: 0,
    status: 'ready',
    score: 0,
    dialogue: "Blue slushie cooldowns on lock—400 APM straight down the center concourse!"
  },
  prune_penny: {
    id: 'prune_penny',
    name: 'Prune Penny',
    title: 'Lantern Wok Matriarch',
    avatarEmoji: '👵',
    stallNumber: 2,
    personality: 'steady',
    styleTag: 'Braised Herb Cable',
    mealSelection: { mainId: 'rye_braid', drinkId: 'prune_fizz', sideId: 'oat_seeds' },
    poopBuildName: 'Braised Herb Cable',
    poopTraitBrief: 'Braided olive-bronze fiber rope fizzing with prune gas. Refuses to snap early.',
    targetLength: 34,
    pushSpeed: 2.4,
    tensileLimit: 49,
    currentLength: 0,
    currentWeight: 0,
    tension: 0,
    status: 'ready',
    score: 0,
    dialogue: "Rye fiber and prune fizz, dearie. Slow, braided, and unbreakable."
  },
  boba_bella: {
    id: 'boba_bella',
    name: 'Boba Bella',
    title: 'Pearl Tea Connoisseur',
    avatarEmoji: '🧋',
    stallNumber: 2,
    personality: 'perfectionist',
    styleTag: 'Caramel Boba Velvet',
    mealSelection: { mainId: 'oat_brioche', drinkId: 'prune_fizz', sideId: 'corn_cup' },
    poopBuildName: 'Caramel Boba Velvet',
    poopTraitBrief: 'Warm mahogany glaze studded with golden sweet corn jewels. Ultra-smooth.',
    targetLength: 37,
    pushSpeed: 2.9,
    tensileLimit: 48,
    currentLength: 0,
    currentWeight: 0,
    tension: 0,
    status: 'ready',
    score: 0,
    dialogue: "Glossy honey oat bind! Zero cracks from rim to water!"
  },
  fiber_fiona: {
    id: 'fiber_fiona',
    name: 'Fiber Fiona',
    title: 'Chia Seed Grandmaster',
    avatarEmoji: '🥗',
    stallNumber: 2,
    personality: 'steady',
    styleTag: 'Chia Fiber Anaconda',
    mealSelection: { mainId: 'rye_braid', drinkId: 'blue_slushie', sideId: 'corn_cup' },
    poopBuildName: 'Chia Fiber Anaconda',
    poopTraitBrief: 'Cryo-cooled braided fiber coil laced with golden corn kernels. Marathon length.',
    targetLength: 40,
    pushSpeed: 2.65,
    tensileLimit: 52,
    currentLength: 0,
    currentWeight: 0,
    tension: 0,
    status: 'ready',
    score: 0,
    dialogue: "Cryo fiber elasticity! Watch a continuous 40-centimeter masterwork!"
  },
  roast_milo: {
    id: 'roast_milo',
    name: 'Roast Master Milo',
    title: 'Triple-Shot Tactician',
    avatarEmoji: '☕',
    stallNumber: 2,
    personality: 'reckless',
    styleTag: 'Obsidian Crema Spike',
    mealSelection: { mainId: 'oat_brioche', drinkId: 'triple_espresso', sideId: 'oat_seeds' },
    poopBuildName: 'Obsidian Crema Spike',
    poopTraitBrief: 'High-gloss crema roast log laced with oat & flax binders. Rapid cooldown surges.',
    targetLength: 38,
    pushSpeed: 3.55,
    tensileLimit: 46,
    currentLength: 0,
    currentWeight: 0,
    tension: 0,
    status: 'ready',
    score: 0,
    dialogue: "Triple roast espresso + oat binders—my cooldown vents faster than yours!"
  },
  chili_diablo: {
    id: 'chili_diablo',
    name: 'El Diablo',
    title: 'Scoville Wing Phantom',
    avatarEmoji: '👹',
    stallNumber: 2,
    personality: 'greedy',
    styleTag: 'Reaper Lava Lance',
    mealSelection: { mainId: 'ghost_burrito', drinkId: 'chili_cooler', sideId: 'chili_crisps' },
    poopBuildName: 'Reaper Lava Lance',
    poopTraitBrief: 'Blistering crimson spear loaded with red chili skins & steaming spice glow.',
    targetLength: 39,
    pushSpeed: 3.95,
    tensileLimit: 46,
    currentLength: 0,
    currentWeight: 0,
    tension: 0,
    status: 'ready',
    score: 0,
    dialogue: "Carolina Reaper + blistered chili crisps! Blink and my lava lance claims the bowl!"
  },
  sir_flushelot: {
    id: 'sir_flushelot',
    name: 'Sir FlusheLot',
    title: 'Emperor of the Porcelain Throne',
    avatarEmoji: '👑',
    stallNumber: 2,
    personality: 'perfectionist',
    styleTag: '24K Sovereign Grand Cru',
    mealSelection: { mainId: 'rye_braid', drinkId: 'triple_espresso', sideId: 'corn_cup' },
    poopBuildName: '24K Sovereign Grand Cru',
    poopTraitBrief: 'Sovereign braided fiber coil glazed in espresso crema & golden corn jewels.',
    targetLength: 44,
    pushSpeed: 3.15,
    tensileLimit: 55,
    currentLength: 0,
    currentWeight: 0,
    tension: 0,
    status: 'ready',
    score: 0,
    dialogue: "Grand Cru perfection! Step up to the Crown Atrium and prove your caliber!"
  }
};

// 10-Stop Planar Non-Linear Mall Food Court Navigation (Bottom-Left Entry -> Sweeping Right over Fast Food Strip -> Centering Midtown -> Tightening Left to Final Stands & Upper-Left Crown Rotunda)
export const TOURNAMENT_LADDER_NODES: LadderNode[] = [
  // Round 1 — Fast Food Mall Strip (branches lean RIGHT from Entrance)
  {
    id: 't0_tony',
    tier: 0,
    col: 0,
    mapPos: { x: 50, y: 85 },
    competitorId: 'big_tony',
    arenaName: 'Grease Pit Burgers',
    toiletStopName: 'Burger Pit Toilet',
    shortStopLabel: 'Burger WC',
    district: 'Fast Food Strip West',
    tintHex: '#fde8dd',
    waterDepthCm: 50,
    nextIds: ['t1_rigatoni', 't1_jax']
  },
  {
    id: 't0_chad',
    tier: 0,
    col: 1,
    mapPos: { x: 82, y: 83 },
    competitorId: 'taco_chad',
    arenaName: 'Neon Taco Stand',
    toiletStopName: 'Taco Alley Loo',
    shortStopLabel: 'Taco Loo',
    district: 'Fast Food Strip East',
    tintHex: '#fcf4ce',
    waterDepthCm: 50,
    nextIds: ['t1_jax', 't1_penny']
  },
  // Round 2 — Midtown Promenade (centering out across main concourse)
  {
    id: 't1_rigatoni',
    tier: 1,
    col: 0,
    mapPos: { x: 26, y: 61 },
    competitorId: 'chef_rigatoni',
    arenaName: "Nonna's Pizza Kitchen",
    toiletStopName: 'Pizza Plaza WC',
    shortStopLabel: 'Pizza WC',
    district: 'Midtown West',
    tintHex: '#ebe4f3',
    waterDepthCm: 53,
    nextIds: ['t2_boba', 't2_fiona']
  },
  {
    id: 't1_jax',
    tier: 1,
    col: 1,
    mapPos: { x: 53, y: 59 },
    competitorId: 'gamer_jax',
    arenaName: 'Slushie & Fry Arcade',
    toiletStopName: 'Arcade Washroom',
    shortStopLabel: 'Arcade WC',
    district: 'Central Promenade',
    tintHex: '#d9eef5',
    waterDepthCm: 53,
    nextIds: ['t2_fiona', 't2_barista']
  },
  {
    id: 't1_penny',
    tier: 1,
    col: 2,
    mapPos: { x: 80, y: 61 },
    competitorId: 'prune_penny',
    arenaName: 'Lantern Wok Counter',
    toiletStopName: 'Lantern Wok WC',
    shortStopLabel: 'Wok WC',
    district: 'Midtown East',
    tintHex: '#deefe9',
    waterDepthCm: 53,
    nextIds: ['t2_barista', 't2_diablo']
  },
  // Round 3 — North Market Final Food Stands (tightening up LEFT as final stands approach)
  {
    id: 't2_boba',
    tier: 2,
    col: 0,
    mapPos: { x: 13, y: 37 },
    competitorId: 'boba_bella',
    arenaName: 'Caramel Pearl Lounge',
    toiletStopName: 'Boba Lounge WC',
    shortStopLabel: 'Boba WC',
    district: 'Final Stands West',
    tintHex: '#f6e59d',
    waterDepthCm: 56,
    nextIds: ['t3_boss']
  },
  {
    id: 't2_fiona',
    tier: 2,
    col: 1,
    mapPos: { x: 34, y: 35 },
    competitorId: 'fiber_fiona',
    arenaName: 'Green Chia Detox Bar',
    toiletStopName: 'Detox Family WC',
    shortStopLabel: 'Detox WC',
    district: 'Final Stands Inner-W',
    tintHex: '#d7eee2',
    waterDepthCm: 56,
    nextIds: ['t3_boss']
  },
  {
    id: 't2_barista',
    tier: 2,
    col: 2,
    mapPos: { x: 55, y: 37 },
    competitorId: 'roast_milo',
    arenaName: 'Black Roast Kiosk',
    toiletStopName: 'Espresso Booth WC',
    shortStopLabel: 'Roast WC',
    district: 'Final Stands Center',
    tintHex: '#fde8dd',
    waterDepthCm: 56,
    nextIds: ['t3_boss']
  },
  {
    id: 't2_diablo',
    tier: 2,
    col: 3,
    mapPos: { x: 76, y: 35 },
    competitorId: 'chili_diablo',
    arenaName: 'El Diablo Wing Pit',
    toiletStopName: 'Wing Pit Lava WC',
    shortStopLabel: 'Lava WC',
    district: 'Final Stands East',
    tintHex: '#fad8d3',
    waterDepthCm: 56,
    nextIds: ['t3_boss']
  },
  // Round 4 — VIP Crown Rotunda (upper-left climax overlooking Atrium Fountain)
  {
    id: 't3_boss',
    tier: 3,
    col: 0,
    mapPos: { x: 28, y: 13 },
    competitorId: 'sir_flushelot',
    arenaName: 'Royal Food Court',
    toiletStopName: 'Royal Porcelain Throne',
    shortStopLabel: 'Royal Throne',
    district: 'Upper-Left Crown Atrium',
    tintHex: '#f6e59d',
    waterDepthCm: 60,
    nextIds: [],
    isBoss: true
  }
];

export const TOURNAMENT_STAGES: StageConfig[] = [
  {
    id: 1,
    name: 'Round 1: Qualifier',
    subtitle: 'First bracket challenger',
    location: 'Corporate HQ Bathroom',
    opponentIds: ['big_tony'],
    ambientColor: 'from-amber-100 to-amber-200',
    waterDepthCm: 50
  },
  {
    id: 2,
    name: 'Round 2: Semifinal',
    subtitle: 'Branching bracket showdown',
    location: 'Route 66 Big Rig Oasis',
    opponentIds: ['gamer_jax'],
    ambientColor: 'from-orange-100 to-amber-200',
    waterDepthCm: 53
  },
  {
    id: 3,
    name: 'Round 3: Title Eliminator',
    subtitle: 'Gatekeeper before the throne',
    location: 'Olympic Wellness Pavilion',
    opponentIds: ['fiber_fiona'],
    ambientColor: 'from-yellow-100 to-amber-200',
    waterDepthCm: 56
  },
  {
    id: 4,
    name: 'Grand Boss: Royal Flush Coliseum',
    subtitle: 'Gold-plated throne, world championship finale',
    location: 'Royal Flush Coliseum',
    opponentIds: ['sir_flushelot'],
    ambientColor: 'from-yellow-100 to-amber-300',
    waterDepthCm: 60
  }
];

export interface QualityTierInfo {
  tier: PoopQualityTier;
  name: string;
  minScore: number;
  maxScore: number;
  multiplier: number;
  icon: string;
  badgeColor: string;
  borderColor: string;
  description: string;
}

export const QUALITY_TIERS: Record<PoopQualityTier, QualityTierInfo> = {
  coarse: {
    tier: 'coarse',
    name: 'Coarse Pellet',
    minScore: 0,
    maxScore: 29,
    multiplier: 1.0,
    icon: '💩',
    badgeColor: 'bg-stone-100 text-stone-800 border-stone-300',
    borderColor: '#78716c',
    description: 'Chalky texture and sluggish character. Needs smoother cadence.'
  },
  smooth: {
    tier: 'smooth',
    name: 'Smooth Nugget',
    minScore: 30,
    maxScore: 54,
    multiplier: 1.2,
    icon: '🤎',
    badgeColor: 'bg-amber-100 text-amber-900 border-amber-300',
    borderColor: '#b45309',
    description: 'Consistent cylindrical form with healthy elasticity.'
  },
  artisanal: {
    tier: 'artisanal',
    name: 'Artisanal Coil',
    minScore: 55,
    maxScore: 74,
    multiplier: 1.5,
    icon: '✨',
    badgeColor: 'bg-emerald-100 text-emerald-950 border-emerald-300',
    borderColor: '#059669',
    description: 'Deep sculpted gleam and charismatic curves. A blue-ribbon entry.'
  },
  sentient: {
    tier: 'sentient',
    name: 'Sentient Masterpiece',
    minScore: 75,
    maxScore: 89,
    multiplier: 1.8,
    icon: '💖',
    badgeColor: 'bg-sky-100 text-sky-950 border-sky-300',
    borderColor: '#0284c7',
    description: 'Brimming with expressive emotion! Eyes sparkle with toilet philosophy.'
  },
  transcendent: {
    tier: 'transcendent',
    name: 'Grand Cru Crown',
    minScore: 90,
    maxScore: 100,
    multiplier: 2.5,
    icon: '👑',
    badgeColor: 'bg-amber-300 text-amber-950 border-yellow-500 shadow-amber-300/60',
    borderColor: '#f59e0b',
    description: 'Peak 2.5x emotive multiplier! Reach Top 10% total score to awaken 24K Gold!'
  }
};

export const QUALITY_ACHIEVEMENTS: QualityAchievement[] = [
  {
    id: 'artisanal_touch',
    name: 'Artisanal Touch',
    emoji: '✨',
    description: 'Reach 55%+ Emotive Quality with steady, rhythmic strain pacing.'
  },
  {
    id: 'sentient_soul',
    name: 'Sentient Soul',
    emoji: '💖',
    description: 'Produce a 75%+ Sentient Specimen with expressive emotive eyes.'
  },
  {
    id: 'golden_idol',
    name: 'The Golden Top 10%',
    emoji: '👑',
    description: 'Surpass the Highest 10% Score Threshold to turn your specimen 24K Gold!'
  },
  {
    id: 'fart_alchemist',
    name: 'Gaseous Alchemist',
    emoji: '💨',
    description: 'Use Fart Boost venting to relieve tension and polish quality by +20%.'
  },
  {
    id: 'drama_queen',
    name: 'Emotive Thespian',
    emoji: '🎭',
    description: 'Cycle through at least 4 distinct emotive expressions in a single continuous log.'
  },
  {
    id: 'grand_cru_pinch',
    name: 'Grand Cru Pinch',
    emoji: '✂️',
    description: 'Execute a clean snip while Poop Quality is at Sentient or Grand Cru level.'
  },
  {
    id: 'cheeky_gambler',
    name: 'Cheeky Gambler',
    emoji: '👋',
    description: 'Survive a risky Bum Smack on a 20+ cm log and still land a Clean Snip!'
  }
];

export function getQualityTier(score: number): PoopQualityTier {
  if (score >= 90) return 'transcendent';
  if (score >= 75) return 'sentient';
  if (score >= 55) return 'artisanal';
  if (score >= 30) return 'smooth';
  return 'coarse';
}

/**
 * Computes the elite Top 10% score threshold required to turn the poop 24K Gold.
 * Uses a high elite floor per mode plus the empirical 90th percentile of recorded runs.
 */
export function getGoldenScoreThreshold(mode: GameMode, records: SnipRecord[]): number {
  const baseFloor = mode === 'PRECISION_SNIP' ? 2250 : 1550;
  const modeScores = records
    .filter((r) => (r.gameMode ?? 'TOURNAMENT') === mode && !r.snapped)
    .map((r) => r.totalPoints)
    .sort((a, b) => b - a);

  if (modeScores.length < 5) {
    return baseFloor;
  }

  const top10Idx = Math.max(0, Math.floor(modeScores.length * 0.1));
  return Math.max(baseFloor, modeScores[top10Idx]);
}

