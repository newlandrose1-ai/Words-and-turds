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
    poopTraitLabel: 'Mahogany Loaf · Oat & Berry',
    poopContribution: 'Warm mahogany base studded with rolled oat crumbs and berry pockets.',
    specialTrait: 'Steady Cadence: +25% Quality rate & -10% tension rise.',
    accentHex: '#b45309',
    specimenColors: ['#9a5b25', '#7c4316', '#431e07'],
    effects: {
      pushSpeedMult: 0.96,
      tensileStrengthMult: 1.12,
      tensionRiseMult: 0.9,
      bonusWeightMult: 1.0,
      girthScale: 1.0,
      qualityGainMult: 1.25,
      scoreMult: 1.0
    }
  },
  {
    id: 'ghost_burrito',
    name: 'Ghost Pepper Bakery Wrap',
    shortName: 'Ghost Wrap',
    category: 'main',
    visualDescription: 'Charred foil wrap stuffed with blistering chili pulp and spiced beans.',
    poopTraitLabel: 'Scorched Crimson · Charred Chili',
    poopContribution: 'Deep crimson-brick body laced with seared pepper pulp & seeds.',
    specialTrait: 'Capsaicin Overdrive: +36% push speed & +14% score, +10% slap drop risk.',
    accentHex: '#dc2626',
    specimenColors: ['#dc2626', '#991b1b', '#450a0a'],
    effects: {
      pushSpeedMult: 1.36,
      tensileStrengthMult: 0.86,
      tensionRiseMult: 1.26,
      bonusWeightMult: 1.1,
      girthScale: 0.96,
      qualityGainMult: 1.08,
      slapRiskMod: 10,
      slapBonusMult: 1.12,
      scoreMult: 1.14
    }
  },
  {
    id: 'rye_braid',
    name: 'Braided Rye & Herb Melt',
    shortName: 'Rye Braid',
    category: 'main',
    visualDescription: 'Thick braided dark sourdough pressed with greens and flax fiber.',
    poopTraitLabel: 'Olive-Bronze · Braided Coil',
    poopContribution: 'Thick olive-earth reinforced coil woven with dark herb fibers.',
    specialTrait: 'Braided Core: +45% snap grip, +18% girth & -8% slap drop risk.',
    accentHex: '#4d7c0f',
    specimenColors: ['#65a30d', '#5c4d23', '#362d12'],
    effects: {
      pushSpeedMult: 0.9,
      tensileStrengthMult: 1.45,
      tensionRiseMult: 0.78,
      bonusWeightMult: 1.24,
      girthScale: 1.18,
      slapRiskMod: -8,
      scoreMult: 1.04
    }
  },
  {
    id: 'chili_mac',
    name: 'Loaded Chili Mac Bun',
    shortName: 'Chili Mac Bun',
    category: 'main',
    visualDescription: 'Hollowed crusty loaf packed with sharp cheddar and beef chili.',
    poopTraitLabel: 'Molten Ochre · Dense Anchor',
    poopContribution: 'Heavy cheddar-ochre log packed with dark chili beef chunks.',
    specialTrait: 'Anchor Mass: +42% gram density & +24% slap payouts, -8% speed.',
    accentHex: '#d97706',
    specimenColors: ['#eab308', '#b45309', '#65350c'],
    effects: {
      pushSpeedMult: 0.92,
      tensileStrengthMult: 1.15,
      tensionRiseMult: 1.1,
      bonusWeightMult: 1.42,
      girthScale: 1.15,
      slapRiskMod: 4,
      slapBonusMult: 1.24,
      scoreMult: 1.08
    }
  },
  {
    id: 'espresso_bun',
    name: 'Dark Roast Brisket Sub',
    shortName: 'Roast Sub',
    category: 'main',
    visualDescription: 'Coffee-rubbed smoked brisket tucked inside toasted black rye.',
    poopTraitLabel: 'Pitch Obsidian · Bark Shreds',
    poopContribution: 'Dark pitch-roast log speckled with smoky brisket bark.',
    specialTrait: 'Brisket Snap: +18% push speed & +25% faster tension cooldown.',
    accentHex: '#78350f',
    specimenColors: ['#4a2511', '#29150b', '#090402'],
    effects: {
      pushSpeedMult: 1.18,
      tensileStrengthMult: 1.02,
      tensionRiseMult: 1.08,
      cooldownMult: 1.25,
      bonusWeightMult: 0.96,
      girthScale: 0.95,
      qualityGainMult: 1.12,
      scoreMult: 1.06
    }
  },
  {
    id: 'double_burger',
    name: 'Double Cheese Burger Stack',
    shortName: 'Double Burger',
    category: 'main',
    visualDescription: 'Sizzling twin beef patties glazed in double cheddar on a toasted sesame bun.',
    poopTraitLabel: 'Caramel Amber · Cheddar Bands',
    poopContribution: 'Builds a dense caramel-amber log marbled with thick melted cheddar bands.',
    specialTrait: 'Colossus Stack: +32% density mass, +16% girth & +18% slap payout, -6% speed.',
    accentHex: '#d97706',
    specimenColors: ['#c87a32', '#924819', '#4a2109'],
    effects: {
      pushSpeedMult: 0.94,
      tensileStrengthMult: 1.12,
      tensionRiseMult: 1.08,
      bonusWeightMult: 1.32,
      girthScale: 1.16,
      slapBonusMult: 1.18,
      scoreMult: 1.06
    }
  },
  {
    id: 'truffle_melt',
    name: 'Truffle Mushroom Melt',
    shortName: 'Truffle Melt',
    category: 'main',
    visualDescription: 'Creamy roasted mushrooms and black truffle butter pressed in warm brioche.',
    poopTraitLabel: 'Velvet Umber · Truffle Slices',
    poopContribution: 'Polishes a smooth umber-taupe velvet body dotted with pale mushroom flecks.',
    specialTrait: 'Silky Finish: +32% grade gain, +22% grip, -18% strain rise & -4% drop risk.',
    accentHex: '#78716c',
    specimenColors: ['#947b6a', '#695244', '#382920'],
    effects: {
      pushSpeedMult: 0.98,
      tensileStrengthMult: 1.22,
      tensionRiseMult: 0.82,
      cooldownMult: 1.12,
      bonusWeightMult: 1.04,
      girthScale: 1.02,
      qualityGainMult: 1.32,
      slapRiskMod: -4,
      scoreMult: 1.08
    }
  },
  {
    id: 'squid_dog',
    name: 'Midnight Squid-Ink Dog',
    shortName: 'Squid-Ink Dog',
    category: 'main',
    visualDescription: 'Charcoal squid-ink frankfurter topped with tangy neon-lime relish.',
    poopTraitLabel: 'Charcoal Violet · Relish Pop',
    poopContribution: 'Forms a sleek charcoal-violet tube popping with neon relish confetti.',
    specialTrait: 'Jetstream Express: +30% push rate & +20% score multiplier; -12% snap grip.',
    accentHex: '#6d28d9',
    specimenColors: ['#68528a', '#3e2d5c', '#1c122e'],
    effects: {
      pushSpeedMult: 1.3,
      tensileStrengthMult: 0.88,
      tensionRiseMult: 1.18,
      bonusWeightMult: 0.95,
      girthScale: 0.93,
      qualityGainMult: 1.06,
      slapRiskMod: 6,
      scoreMult: 1.2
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
    poopContribution: 'Sprinkles rising carbonation bubbles across the log sheen.',
    specialTrait: 'Gaseous Relief: +35% Fart vent relief & +14% quality gain.',
    accentHex: '#0284c7',
    specimenColors: ['#7c2d12', '#581c87', '#3b0764'],
    effects: {
      pushSpeedMult: 1.04,
      cooldownMult: 1.18,
      fartVentMult: 1.35,
      qualityGainMult: 1.14,
      tensileStrengthMult: 0.96
    }
  },
  {
    id: 'triple_espresso',
    name: 'Triple Espresso Shot',
    shortName: 'Espresso Shot',
    category: 'drink',
    visualDescription: 'Cracked porcelain cup of black roast topped with thick amber crema.',
    poopTraitLabel: 'Crema Swirls · High Gloss',
    poopContribution: 'Paints caramel crema marbling swirls and glossy lacquer shine.',
    specialTrait: 'Hyper Venting: +55% cheek cooldown & +35% Fart relief, +6% strain rise.',
    accentHex: '#92400e',
    specimenColors: ['#78350f', '#451a03', '#1c1917'],
    effects: {
      pushSpeedMult: 1.12,
      tensionRiseMult: 1.06,
      cooldownMult: 1.55,
      fartVentMult: 1.35,
      qualityGainMult: 1.06,
      scoreMult: 1.04
    }
  },
  {
    id: 'chili_cooler',
    name: 'Scoville Fire Tonic',
    shortName: 'Fire Tonic',
    category: 'drink',
    visualDescription: 'Glass bottle of crimson pepper-lime tonic with suspended chili seeds.',
    poopTraitLabel: 'Heat Wisps · Spice Glow',
    poopContribution: 'Adds a crimson glow and rising spicy steam wisps under strain.',
    specialTrait: 'Spice Surge: +12% speed, +15% slap reward & +8% score; +6% slap risk.',
    accentHex: '#ef4444',
    specimenColors: ['#ef4444', '#b91c1c', '#7f1d1d'],
    effects: {
      pushSpeedMult: 1.12,
      tensileStrengthMult: 0.95,
      tensionRiseMult: 1.1,
      slapRiskMod: 6,
      slapBonusMult: 1.15,
      scoreMult: 1.08
    }
  },
  {
    id: 'chia_shake',
    name: 'Green Chia Fiber Tonic',
    shortName: 'Chia Tonic',
    category: 'drink',
    visualDescription: 'Mason jar of cold herbal greens thick with hydrated chia seeds.',
    poopTraitLabel: 'Herbal Sheen · Chia Specks',
    poopContribution: 'Coats the log with an herbal sheen and dark/white chia specks.',
    specialTrait: 'Elastic Seal: +14% snap grip, -12% tension rise & -5% slap drop risk.',
    accentHex: '#65a30d',
    specimenColors: ['#84cc16', '#4d7c0f', '#365314'],
    effects: {
      tensileStrengthMult: 1.14,
      tensionRiseMult: 0.88,
      cooldownMult: 1.15,
      girthScale: 1.05,
      slapRiskMod: -5,
      qualityGainMult: 1.1
    }
  },
  {
    id: 'cheddar_malt',
    name: 'Heavy Cream Malt Shake',
    shortName: 'Cream Malt',
    category: 'drink',
    visualDescription: 'Tall steel-rimmed malt cup overflowing with thick toasted custard.',
    poopTraitLabel: 'Velour Bands · Heavy Slump',
    poopContribution: 'Ribbons creamy golden-tan bands across a thicker, heavier log.',
    specialTrait: 'Cream Density: +20% gram mass, +8% girth & +18% slap jackpot; -6% speed.',
    accentHex: '#f59e0b',
    specimenColors: ['#fde047', '#d97706', '#92400e'],
    effects: {
      pushSpeedMult: 0.94,
      bonusWeightMult: 1.2,
      girthScale: 1.08,
      slapBonusMult: 1.18,
      scoreMult: 1.05
    }
  },
  {
    id: 'blue_slushie',
    name: 'Electric Blue Slushie',
    shortName: 'Blue Slushie',
    category: 'drink',
    visualDescription: 'Frosted convenience dome cup overflowing with icy blue raspberry slush.',
    poopTraitLabel: 'Icy Cyan Glaze · Chill Sheen',
    poopContribution: 'Wraps the log in cool sky-cyan glaze streaks and crisp frost glints.',
    specialTrait: 'Cryo Vent: +45% cheek cooldown, -16% strain rise & -4% drop risk.',
    accentHex: '#0284c7',
    specimenColors: ['#38bdf8', '#0284c7', '#0c4a6e'],
    effects: {
      pushSpeedMult: 1.08,
      tensionRiseMult: 0.84,
      cooldownMult: 1.45,
      fartVentMult: 1.18,
      slapRiskMod: -4,
      qualityGainMult: 1.08
    }
  },
  {
    id: 'boba_milk_tea',
    name: 'Salted Caramel Milk Tea',
    shortName: 'Caramel Boba',
    category: 'drink',
    visualDescription: 'Plastic shaker cup packed with glossy brown-sugar tapioca pearls and milk foam.',
    poopTraitLabel: 'Boba Pearls · Caramel Gloss',
    poopContribution: 'Dotted with shiny dark boba pearls inside a buttery caramel syrup coat.',
    specialTrait: 'Chewy Binder: +18% snap grip, +16% mass, +12% slap bonus & +6% girth.',
    accentHex: '#b45309',
    specimenColors: ['#eab308', '#b45309', '#5c2d0c'],
    effects: {
      tensileStrengthMult: 1.18,
      bonusWeightMult: 1.16,
      girthScale: 1.06,
      slapBonusMult: 1.12,
      qualityGainMult: 1.1
    }
  },
  {
    id: 'garlic_ramen',
    name: 'Double Garlic Ramen Broth',
    shortName: 'Garlic Broth',
    category: 'drink',
    visualDescription: 'Steaming paper cup of rich golden garlic-pork broth with green scallions.',
    poopTraitLabel: 'Golden Oil Slick · Plumes',
    poopContribution: 'Adds glistening golden broth droplets, green onion flecks, and heavy steam.',
    specialTrait: 'Broth Surge: +22% push rate, +45% fart relief & +10% score; +7% slap risk.',
    accentHex: '#ca8a04',
    specimenColors: ['#fde047', '#ca8a04', '#713f12'],
    effects: {
      pushSpeedMult: 1.22,
      cooldownMult: 1.12,
      fartVentMult: 1.45,
      slapRiskMod: 7,
      scoreMult: 1.1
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
    specialTrait: 'Clean Bite: +12% quality gain & -4% slap drop risk.',
    accentHex: '#eab308',
    specimenColors: ['#facc15', '#eab308', '#a16207'],
    effects: {
      tensileStrengthMult: 1.06,
      qualityGainMult: 1.12,
      bonusWeightMult: 1.04,
      slapRiskMod: -4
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
    specialTrait: 'Daredevil Flakes: +20% slap jackpot & +8% score at +8% slap drop risk.',
    accentHex: '#dc2626',
    specimenColors: ['#ef4444', '#dc2626', '#7f1d1d'],
    effects: {
      pushSpeedMult: 1.06,
      slapRiskMod: 8,
      slapBonusMult: 1.2,
      scoreMult: 1.08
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
    specialTrait: 'Chunky Bulk: +15% gram weight & +15% slap payout; -4% speed.',
    accentHex: '#d97706',
    specimenColors: ['#fef08a', '#f59e0b', '#a16207'],
    effects: {
      pushSpeedMult: 0.96,
      bonusWeightMult: 1.15,
      girthScale: 1.05,
      slapBonusMult: 1.15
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
    specialTrait: 'Reinforced Binder: +14% tensile grip, -8% tension rise & -6% slap risk.',
    accentHex: '#84cc16',
    specimenColors: ['#fde68a', '#84cc16', '#4d7c0f'],
    effects: {
      tensileStrengthMult: 1.14,
      tensionRiseMult: 0.92,
      cooldownMult: 1.1,
      slapRiskMod: -6
    }
  },
  {
    id: 'crumble_tots',
    name: 'Bacon & Jalapeno Tots',
    shortName: 'Bacon Tots',
    category: 'side',
    visualDescription: 'Crispy fried potato tots dusted with smoky dark bacon bits.',
    poopTraitLabel: 'Fried Tots & Bacon Bits',
    poopContribution: 'Loads golden fried tot cubes and smoky dark crumble chunks.',
    specialTrait: 'Jackpot Crunch: +24% smack jackpot, +10% mass & +6% score; +4% slap risk.',
    accentHex: '#b91c1c',
    specimenColors: ['#fbbf24', '#991b1b', '#451a03'],
    effects: {
      bonusWeightMult: 1.1,
      slapRiskMod: 4,
      slapBonusMult: 1.24,
      scoreMult: 1.06
    }
  },
  {
    id: 'popcorn_bucket',
    name: 'Loaded Popcorn Bucket',
    shortName: 'Popcorn Bucket',
    category: 'side',
    visualDescription: 'Striped arcade bucket overflowing with salted buttered movie popcorn.',
    poopTraitLabel: 'Golden Butter Hulls',
    poopContribution: 'Embeds puffy pale-gold corn hulls and flaky butter flecks across every curve.',
    specialTrait: 'Airy Loft: +16% grade gain, +18% fart relief & +5% girth.',
    accentHex: '#eab308',
    specimenColors: ['#fef9c3', '#facc15', '#a16207'],
    effects: {
      qualityGainMult: 1.16,
      fartVentMult: 1.18,
      girthScale: 1.05,
      scoreMult: 1.04
    }
  },
  {
    id: 'sesame_fries',
    name: 'Sesame Scallion Fries',
    shortName: 'Sesame Fries',
    category: 'side',
    visualDescription: 'Crisp shoestring potato fries tossed with toasted sesame seeds and chives.',
    poopTraitLabel: 'Shoestring Strips & Sesame',
    poopContribution: 'Laces crispy golden potato slivers and speckled black/white sesame seeds.',
    specialTrait: 'Crisp Tempo: +14% push speed, +8% tensile grip & +5% score.',
    accentHex: '#d97706',
    specimenColors: ['#fde047', '#d97706', '#78350f'],
    effects: {
      pushSpeedMult: 1.14,
      tensileStrengthMult: 1.08,
      scoreMult: 1.05
    }
  },
  {
    id: 'pickle_rings',
    name: 'Dill Pickle & Onion Rings',
    shortName: 'Pickle Rings',
    category: 'side',
    visualDescription: 'Crunchy beer-battered onion hoops stacked alongside tangy sliced dill pickles.',
    poopTraitLabel: 'Pickle Coins & Onion Hoops',
    poopContribution: 'Packs tangy neon-green pickle discs and crunchy golden onion hoops.',
    specialTrait: 'Heavy Crunch: +10% girth, +10% mass & +16% slap payout; +4% drop risk.',
    accentHex: '#65a30d',
    specimenColors: ['#a3e635', '#65a30d', '#365314'],
    effects: {
      girthScale: 1.1,
      bonusWeightMult: 1.1,
      slapBonusMult: 1.16,
      slapRiskMod: 4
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
      return { mainId: 'rye_braid', drinkId: 'chia_shake', sideId: 'oat_seeds' };
    case 'triple_espresso':
      return { mainId: 'espresso_bun', drinkId: 'triple_espresso', sideId: 'crumble_tots' };
    case 'cheesy_curry':
      return { mainId: 'chili_mac', drinkId: 'cheddar_malt', sideId: 'mac_cup' };
    case 'balanced':
    default:
      return { ...DEFAULT_MEAL_SELECTION };
  }
}

export function normalizeMealSelection(raw?: Partial<MealSelection> | null): MealSelection {
  const validMain = MEAL_MAINS.some((m) => m.id === raw?.mainId) ? raw!.mainId! : DEFAULT_MEAL_SELECTION.mainId;
  const validDrink = MEAL_DRINKS.some((d) => d.id === raw?.drinkId) ? raw!.drinkId! : DEFAULT_MEAL_SELECTION.drinkId;
  const validSide = MEAL_SIDES.some((s) => s.id === raw?.sideId) ? raw!.sideId! : DEFAULT_MEAL_SELECTION.sideId;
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

  if (main.id === 'squid_dog' && speed >= 1.4) {
    return { archetype: 'MIDNIGHT JETSTREAM', bestFor: 'Supersonic Points & Speedrun' };
  }
  if (main.id === 'truffle_melt' && qual >= 1.35) {
    return { archetype: 'VELVET GRAND CRU', bestFor: 'Top 10% Golden Quality Runs' };
  }
  if (speed >= 1.35) {
    return { archetype: 'SCORCHED EXPRESS', bestFor: 'High-Risk Speedrun & Points' };
  }
  if (grip >= 1.4) {
    return { archetype: 'IRON BRAID BUILD', bestFor: 'Deep Tournament Length' };
  }
  if (mass >= 1.45) {
    return { archetype: 'HEAVYWEIGHT COMBO', bestFor: 'Mass & Slap Jackpots' };
  }
  if (cool >= 1.5) {
    return { archetype: 'CRYO ROAST RHYTHM', bestFor: 'Burst Pumping & Venting' };
  }
  if (slap >= 1.32) {
    return { archetype: 'DAREDEVIL TRAY', bestFor: 'Bum Smack Gambles' };
  }
  if (qual >= 1.32) {
    return { archetype: 'SURGICAL SNIPER', bestFor: 'Precision Target Hits' };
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
    mealSelection: { mainId: 'double_burger', drinkId: 'cheddar_malt', sideId: 'pickle_rings' },
    poopBuildName: 'Beefy Anchor Log',
    poopTraitBrief: 'Caramel cheddar bands & crispy pickle coins. Thick girth and heavy steady pace.',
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
    mealSelection: { mainId: 'chili_mac', drinkId: 'garlic_ramen', sideId: 'mac_cup' },
    poopBuildName: 'Four-Cheese Mortar',
    poopTraitBrief: 'Molten ochre log packed with curved elbow macaroni & rich broth weight.',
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
    mealSelection: { mainId: 'squid_dog', drinkId: 'blue_slushie', sideId: 'sesame_fries' },
    poopBuildName: 'Neon Voltage Tube',
    poopTraitBrief: 'Charcoal-violet tube with icy cyan glaze & sesame fry flecks. Blistering speed!',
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
    mealSelection: { mainId: 'oat_brioche', drinkId: 'boba_milk_tea', sideId: 'popcorn_bucket' },
    poopBuildName: 'Caramel Boba Velvet',
    poopTraitBrief: 'Mahogany glaze studded with dark tapioca pearls & butter popcorn hulls. Ultra-smooth.',
    targetLength: 37,
    pushSpeed: 2.9,
    tensileLimit: 48,
    currentLength: 0,
    currentWeight: 0,
    tension: 0,
    status: 'ready',
    score: 0,
    dialogue: "Glossy brown-sugar boba bind! Zero cracks from rim to water!"
  },
  fiber_fiona: {
    id: 'fiber_fiona',
    name: 'Fiber Fiona',
    title: 'Chia Seed Grandmaster',
    avatarEmoji: '🥗',
    stallNumber: 2,
    personality: 'steady',
    styleTag: 'Chia Fiber Anaconda',
    mealSelection: { mainId: 'rye_braid', drinkId: 'chia_shake', sideId: 'corn_cup' },
    poopBuildName: 'Chia Fiber Anaconda',
    poopTraitBrief: 'Herbal-sheen coil laced with hydrated chia seeds & golden corn kernels. Marathon length.',
    targetLength: 40,
    pushSpeed: 2.65,
    tensileLimit: 52,
    currentLength: 0,
    currentWeight: 0,
    tension: 0,
    status: 'ready',
    score: 0,
    dialogue: "Hydrated chia elasticity! Watch a continuous 40-centimeter masterwork!"
  },
  roast_milo: {
    id: 'roast_milo',
    name: 'Roast Master Milo',
    title: 'Triple-Shot Tactician',
    avatarEmoji: '☕',
    stallNumber: 2,
    personality: 'reckless',
    styleTag: 'Obsidian Crema Spike',
    mealSelection: { mainId: 'espresso_bun', drinkId: 'triple_espresso', sideId: 'sesame_fries' },
    poopBuildName: 'Obsidian Crema Spike',
    poopTraitBrief: 'Pitch-black roast log streaked with amber crema & sesame crunch. Rapid cooldown surges.',
    targetLength: 38,
    pushSpeed: 3.55,
    tensileLimit: 46,
    currentLength: 0,
    currentWeight: 0,
    tension: 0,
    status: 'ready',
    score: 0,
    dialogue: "Triple roast espresso + brisket bark—my cooldown vents faster than yours!"
  },
  chili_diablo: {
    id: 'chili_diablo',
    name: 'El Diablo',
    title: 'Scoville Wing Phantom',
    avatarEmoji: '👹',
    stallNumber: 2,
    personality: 'greedy',
    styleTag: 'Reaper Lava Lance',
    mealSelection: { mainId: 'ghost_burrito', drinkId: 'garlic_ramen', sideId: 'crumble_tots' },
    poopBuildName: 'Reaper Lava Lance',
    poopTraitBrief: 'Blistering crimson spear loaded with bacon tots & steaming garlic oil slicks.',
    targetLength: 39,
    pushSpeed: 3.95,
    tensileLimit: 46,
    currentLength: 0,
    currentWeight: 0,
    tension: 0,
    status: 'ready',
    score: 0,
    dialogue: "Carolina Reaper + bacon tots! Blink and my lava lance claims the bowl!"
  },
  sir_flushelot: {
    id: 'sir_flushelot',
    name: 'Sir FlusheLot',
    title: 'Emperor of the Porcelain Throne',
    avatarEmoji: '👑',
    stallNumber: 2,
    personality: 'perfectionist',
    styleTag: '24K Sovereign Grand Cru',
    mealSelection: { mainId: 'truffle_melt', drinkId: 'boba_milk_tea', sideId: 'corn_cup' },
    poopBuildName: '24K Sovereign Grand Cru',
    poopTraitBrief: 'Velvet truffle umber marbled with boba gloss & golden corn jewels. Peak poise and stamina.',
    targetLength: 44,
    pushSpeed: 3.15,
    tensileLimit: 55,
    currentLength: 0,
    currentWeight: 0,
    tension: 0,
    status: 'ready',
    score: 0,
    dialogue: "Truffle Grand Cru perfection! Step up to the Crown Atrium and prove your caliber!"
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

