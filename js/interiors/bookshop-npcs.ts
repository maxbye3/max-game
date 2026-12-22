import { characterAsset } from '../core/character-assets.js';

export interface BookshopNpc {
  readonly id: string;
  readonly source: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export const BOOKSHOP_NPCS: readonly BookshopNpc[] = [
  {
    id: 'helen',
    source: `../${characterAsset('helen', 'mapSprite')}`,
    x: 350,
    y: 505,
    width: 47,
    height: 84,
  },
];
