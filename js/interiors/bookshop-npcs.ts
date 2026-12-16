import { characterAsset } from '../core/character-assets.js';

export interface BookshopNpc {
  readonly id: string;
  readonly source: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export const BOOKSHOP_SUZANNE = {
  id: 'suzanne',
  source: `../${characterAsset('suzanne', 'mapSprite')}`,
  x: 166,
  y: 314,
  width: 26,
  height: 52,
} as const satisfies BookshopNpc;

export const BOOKSHOP_NPCS: readonly BookshopNpc[] = [
  {
    id: 'helen',
    source: `../${characterAsset('helen', 'mapSprite')}`,
    x: 350,
    y: 505,
    width: 47,
    height: 84,
  },
  BOOKSHOP_SUZANNE,
];
