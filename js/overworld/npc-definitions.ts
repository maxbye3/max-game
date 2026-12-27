import { ADAM_FACTS } from '../characters/adam/adam-facts.js';
import { GEORGIA, georgiaState } from '../characters/georgia/georgia.js';
import { getNextArsenalFixtureDialogue } from '../characters/ed/arsenal-fixture.js';
import { ADAM_ITEM, ALEX_S_ITEM, ALICE_ITEM, BOCHRA_ITEM, CHRIS_ITEM, DAN_ITEM, ED_ITEM, GEORGIA_ITEM, GLASS_ARTWORK_ITEM, INESSA_ITEM, JOE_ITEM, JU_ITEM, KATIE_ITEM, OSH_ITEM, OSCAR_ITEM, SAM_ITEM, SUZANNE_ITEM, type GiftItem, GIFT_ITEMS } from '../core/inventory-gifts.js';
import { type Song } from '../interiors/music-library.js';
import { CHARACTER_DIALOGUE_LINES } from '../generated/dialogues/index.js';
import { MAP_NPC_POSITIONS } from './map-npc-positions.js';
import { characterAsset } from '../core/character-assets.js';

export interface NpcDefinition {
  readonly id: keyof typeof CHARACTER_DIALOGUE_LINES | 'alexS' | 'marinaD';
  readonly name: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly interactionDistance: number;
  readonly getPosition?: () => { readonly x: number; readonly y: number };
  readonly itemGift?: GiftItem;
  readonly songReward?: Song;
  readonly dialogueLines: readonly string[];
  readonly voiceSource?: string;
  readonly getFixtureLine?: () => Promise<string>;
  readonly followUpLine?: () => string;
  // Said after the rotating greeting, every time the player walks up.
  readonly requestLine?: string;
}

type NpcOptions = Omit<NpcDefinition, 'id' | 'dialogueLines' | 'width' | 'height' | 'interactionDistance'>
  & Partial<Pick<NpcDefinition, 'width' | 'height' | 'interactionDistance'>>
  & { readonly character?: keyof typeof CHARACTER_DIALOGUE_LINES };

function defineNpc(id: NpcDefinition['id'], { character, ...options }: NpcOptions): NpcDefinition {
  const key = character ?? id;
  const dialogueLines = CHARACTER_DIALOGUE_LINES[key as keyof typeof CHARACTER_DIALOGUE_LINES] ?? [];
  if (!dialogueLines.length && !options.voiceSource) throw new Error(`Missing dialogue for NPC: ${key}`);
  return { id, width: 25, height: 52, interactionDistance: 58, dialogueLines, ...options };
}

// Alice and Chris are already rendered at these positions by map-characters.ts.
export const ALICE = defineNpc('alice', {
  name: 'Alice',
  x: 260,
  y: 120,
  itemGift: ALICE_ITEM,
});

export const CHRIS = defineNpc('chris', {
  name: 'Chris',
  ...MAP_NPC_POSITIONS.chris,
  itemGift: CHRIS_ITEM,
});

export const ADAM = defineNpc('adam', {
  name: 'adam',
  x: 195,
  y: 916,
  width: 37,
  height: 60,
  interactionDistance: 56,
  followUpLine: nextAdamFact,
  itemGift: ADAM_ITEM,
});

export const ED = defineNpc('ed', {
  name: 'ed',
  x: 254,
  y: 909,
  height: 54,
  interactionDistance: 56,
  getFixtureLine: getNextArsenalFixtureDialogue,
  itemGift: ED_ITEM,
  songReward: 'Outer wildeds',
});

export const MIKE = defineNpc('mike', {
  name: 'mike',
  x: 300,
  y: 685,
  width: 40,
  height: 46,
  interactionDistance: 56,
  itemGift: GIFT_ITEMS[0]!,
});

export const REI = defineNpc('rei', {
  name: 'rei',
  x: 456,
  y: 500,
  width: 32,
  height: 45,
  interactionDistance: 56,
  songReward: 'Lemon jelly',
  requestLine: 'I need some red paint to finish this sign. Help me find some',
});

// Marina D is already drawn by map-characters.ts.
export const MARINA_D = defineNpc('marinaD', {
  character: 'marina-d',
  name: 'marina d',
  ...MAP_NPC_POSITIONS.marinaD,
});

export const MADDY = defineNpc('maddy', {
  name: 'Maddy',
  ...MAP_NPC_POSITIONS.maddy,
  height: 59,
});

// Sam is already drawn by map-characters.ts.
export const SAM = defineNpc('sam', {
  name: 'Sam',
  x: 324,
  y: 974,
  itemGift: SAM_ITEM,
});

export const RUBY = defineNpc('ruby', {
  name: 'Ruby',
  ...MAP_NPC_POSITIONS.ruby,
  height: 47,
  songReward: 'Moomoo',
});

// Katie is already drawn by map-characters.ts; she is distinct from Katy.
export const KATIE = defineNpc('katie', {
  name: 'Katie',
  x: 1130,
  y: 1018,
  itemGift: KATIE_ITEM,
});

export const GARRETT = defineNpc('garrett', {
  name: 'Garrett',
  x: 820,
  y: 570,
});

export const TALULAH = defineNpc('talulah', {
  name: 'Talulah',
  x: 858,
  y: 570,
});

export const MICKY = defineNpc('micky', {
  name: 'Micky',
  x: 900,
  y: 1008,
});

export const SAMUEL = defineNpc('samuel', {
  name: 'Samuel',
  x: 382,
  y: 1127,
});

export const SUZANNE = defineNpc('suzanne', {
  name: 'Suzanne',
  x: 313,
  y: 894,
  itemGift: SUZANNE_ITEM,
});

export const RAHLA = defineNpc('rahla', {
  name: 'Rahla',
  x: 1172,
  y: 478,
  voiceSource: characterAsset('rahla', 'dialogueAudio'),
});

export const STEPHANIE = defineNpc('stephanie', {
  name: 'Stephanie',
  x: 840,
  y: 381,
  height: 46,
  itemGift: GLASS_ARTWORK_ITEM,
});

// Oscar is already drawn by map-characters.ts.
export const OSCAR = defineNpc('oscar', {
  name: 'Oscar',
  x: 636,
  y: 564,
  itemGift: OSCAR_ITEM,
});

export const INESSA = defineNpc('inessa', {
  name: 'Inessa',
  x: 493,
  y: 96,
  itemGift: INESSA_ITEM,
});

export const OSH = defineNpc('osh', {
  name: 'Osh',
  height: 46,
  ...MAP_NPC_POSITIONS.osh,
  itemGift: OSH_ITEM,
});

export const JU = defineNpc('ju', {
  name: 'Ju',
  ...MAP_NPC_POSITIONS.ju,
  itemGift: JU_ITEM,
});

export const BOCHRA = defineNpc('bochra', {
  name: 'Bochra',
  ...MAP_NPC_POSITIONS.bochra,
  itemGift: BOCHRA_ITEM,
});

export const DAN = defineNpc('dan', {
  name: 'Dan',
  ...MAP_NPC_POSITIONS.dan,
  height: 48,
  itemGift: DAN_ITEM,
});

export const JOE = defineNpc('joe', {
  name: 'Joe',
  x: 1080,
  y: 1070,
  itemGift: JOE_ITEM,
});

export const ALEX_S = defineNpc('alexS', {
  character: 'alex-s',
  name: 'Alex S',
  ...MAP_NPC_POSITIONS.alexS,
  width: 20,
  height: 46,
  songReward: 'Africa',
  itemGift: ALEX_S_ITEM,
});

export const KATY = defineNpc('katy', {
  name: 'Katy',
  ...MAP_NPC_POSITIONS.katy,
  width: 35,
  itemGift: GIFT_ITEMS[1]!,
});

export const GEORGIA_NPC = defineNpc('georgia', {
  name: 'Georgia',
  x: GEORGIA.x,
  y: GEORGIA.y,
  width: GEORGIA.width,
  height: GEORGIA.height,
  interactionDistance: 64,
  getPosition: () => georgiaState,
  itemGift: GEORGIA_ITEM,
});

export const NPCS: readonly NpcDefinition[] = [ADAM, ED, MIKE, REI, MARINA_D, MADDY, SAM, RUBY, KATIE, GARRETT, TALULAH, OSCAR, OSH, INESSA, JU, BOCHRA, DAN, JOE, ALEX_S, KATY, GEORGIA_NPC, ALICE, CHRIS, SAMUEL, RAHLA, STEPHANIE, MICKY, SUZANNE];

let adamFactIndex = 0;
function nextAdamFact(): string {
  const fact = ADAM_FACTS[adamFactIndex % ADAM_FACTS.length] ?? '';
  adamFactIndex += 1;
  return fact;
}
