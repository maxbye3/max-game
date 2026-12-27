import { SEAL_SPRITE_SOURCE } from '../generated/core/seal-sprite.generated.js';
import { hasCaveTransformation } from '../core/cave-transformation.js';
import { isSiblingPursuitActive } from '../core/sibling-pursuit.js';
import { GHOST_SPRITE_SOURCE } from '../generated/core/ghost-sprite.generated.js';
import { createDiaryRoomNpcs } from './diary-room-npcs.js';
import { BOOKSHOP_NPCS } from './bookshop-npcs.js';
import { characterAsset, playerAsset } from '../core/character-assets.js';
import { GYM_NPCS } from './gym-npcs.js';
import { MUSIC_HOUSE_NPCS } from './music-house-npcs.js';
import { isTimAtCinema, isTimAtMusicShop } from '../characters/tim/tim-location.js';
import { SHOW_COLLISION_SHAPES } from '../core/config.js';
import { webImageSource } from '../core/web-images.js';
import { loadInteriorImage } from './interior-image-loading.js';
import { interiorBackgroundSource, interiorRenderAssets } from './render-assets.js';
import { CINEMA_FILM_SOURCE } from '../generated/interiors/cinema-film.generated.js';
import { STUDIO_ARTISTS, CINEMA_JASON, CINEMA_KIRIN, type InteriorScene } from './interior-scenes.js';
export function createInteriorAssets(scene: InteriorScene, SEAL_MODE: boolean, wheldonPlayer: boolean, ghostWheldonPlayer: boolean) {
  const isDiaryLabInterior = scene.kind === 'diaryLab';
  const isMusicShopInterior = scene.kind === 'musicShop';
  const isGymInterior = scene.kind === 'gym';
  const isBookshopInterior = scene.kind === 'bookshop';
  const isCinemaInterior = scene.kind === 'cinema';
  const cinemaFilm = isCinemaInterior ? document.createElement('video') : null;
  if (cinemaFilm) {
    cinemaFilm.muted = true;
    cinemaFilm.loop = true;
    cinemaFilm.playsInline = true;
    cinemaFilm.preload = 'none';
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cinemaFilm.pause();
      else if (cinemaFilm.src) void cinemaFilm.play().catch(() => {});
    });
    window.addEventListener('pagehide', () => cinemaFilm.pause());
  }
  const isCaveInterior = scene.kind === 'cave';
  const cavePlayerChair = scene.kind === 'cave' && hasCaveTransformation() ? new Image() : null;
  if (cavePlayerChair) cavePlayerChair.src = webImageSource(`../${characterAsset('siblings', 'playerChair')}`);
  const interior = new Image(); const collisionMask = new Image();
  const deferredImages: { image: HTMLImageElement; source: string }[] = [];
  const doorOverlay = new Image(); const spriteSheet = new Image();
  const ghostSpriteSheet = new Image();
  ghostSpriteSheet.src = GHOST_SPRITE_SOURCE;
  const noelSprite = new Image(); const siblingsSprite = new Image();
  const gardenPanda = new Image();
  const musicDjMachine = new Image(); const gymGloves = new Image();
  const bookshopNpcs = BOOKSHOP_NPCS.map((npc) => ({ ...npc, image: new Image() }));
  const diaryRoomNpcs = isDiaryLabInterior ? createDiaryRoomNpcs().filter((npc) => !(wheldonPlayer && npc.id === 'wheldon')) : [];
  const musicHouseNpcs = MUSIC_HOUSE_NPCS.filter((npc) => npc.id !== 'tim' || isTimAtMusicShop()).map((npc, index) => ({ ...npc, id: npc.id ?? (index === 0 ? 'andy' : 'aliya'), image: new Image() }));
  const studioNpcs = scene.kind === 'artStudio' ? STUDIO_ARTISTS.map((artist) => {
    const image = new Image();
    image.src = webImageSource(`../${characterAsset(artist.id, 'mapSprite')}`);
    return { ...artist, image };
  }) : [];
  const gymNpcs = GYM_NPCS.map((npc) => ({ ...npc, image: new Image() }));
  const timCinemaSeat = isCinemaInterior && isTimAtCinema() ? new Image() : null;
  const cinemaNpcs = isCinemaInterior ? [
    { id: 'dad', source: `../${characterAsset('dad', 'avatar')}`, x: 398, y: 462, width: 61, height: 92, image: new Image() },
    { id: 'kirin', source: `../${characterAsset('kirin', 'mapSprite')}`, ...CINEMA_KIRIN, image: new Image() },
    { id: 'jason', source: `../${characterAsset('jason', 'mapSprite')}`, ...CINEMA_JASON, image: new Image() },
  ] : [];
  interior.fetchPriority = 'high';
  spriteSheet.fetchPriority = 'high';
  interior.src = interiorBackgroundSource(scene.backgroundSource);
  const interiorFrames = scene.backgroundAnimation?.sources.map((source) => {
    if (source === scene.backgroundSource) return interior;
    const image = new Image();
    deferredImages.push({ image, source });
    return image;
  }) ?? [];
  for (const npc of diaryRoomNpcs) {
    for (const frame of npc.frames?.slice(1) ?? []) {
      if (frame.source) deferredImages.push({ image: frame.image, source: frame.source });
    }
  }
  if (SHOW_COLLISION_SHAPES && scene.collisionMaskSource) collisionMask.src = scene.collisionMaskSource;
  if (scene.doorOverlaySource) {
    const prepared = interiorRenderAssets.doors[scene.kind];
    doorOverlay.src = prepared ? `../${prepared.source}` : webImageSource(scene.doorOverlaySource);
  }
  const playerSpriteSource = ghostWheldonPlayer ? characterAsset('alex-s', 'ghostWheldonSprite') : wheldonPlayer ? characterAsset('alex-s', 'wheldonSprite') : SEAL_MODE ? SEAL_SPRITE_SOURCE : playerAsset('spriteSheet');
  spriteSheet.src = playerSpriteSource.startsWith('data:') ? playerSpriteSource : webImageSource(`../${playerSpriteSource}`);
  if (scene.kind === 'mansion') noelSprite.src = webImageSource(`../${characterAsset('noel', 'interiorAvatar')}`);
  if (scene.kind === 'plantRoom') gardenPanda.src = webImageSource('../img/internal/art/panda.png');
  if (isCaveInterior || isSiblingPursuitActive()) siblingsSprite.src = `../${interiorRenderAssets.siblings.source}`;
  if (isMusicShopInterior) musicDjMachine.src = webImageSource('../img/internal/music-dj-machine.png');
  if (isBookshopInterior) {
    bookshopNpcs.forEach((npc) => {
      npc.image.src = webImageSource(npc.source);
    });
  }
  if (isMusicShopInterior) {
    musicHouseNpcs.forEach((npc) => {
      npc.image.src = webImageSource(npc.source);
    });
  }
  if (isGymInterior) { gymGloves.src = webImageSource('../img/internal/gloves.png'); gymNpcs.forEach((npc) => { npc.image.src = webImageSource(npc.source); }); }
  if (timCinemaSeat) timCinemaSeat.src = webImageSource('../img/internal/cinema-tim-seat.png');
  if (isCinemaInterior) cinemaNpcs.forEach((npc) => { npc.image.src = webImageSource(npc.source); });

  const requiredImages = [
    ...(cavePlayerChair ? [cavePlayerChair] : []),
    interior,
    spriteSheet,
    ghostSpriteSheet,
    ...(SHOW_COLLISION_SHAPES && scene.collisionMaskSource ? [collisionMask] : []),
    ...(scene.doorOverlaySource ? [doorOverlay] : []),
    ...diaryRoomNpcs.map((npc) => npc.image),
    ...(scene.kind === 'artStudio' ? [...studioNpcs.map((npc) => npc.image)] : []),
    ...(scene.kind === 'mansion' ? [noelSprite] : []),
    ...(isBookshopInterior ? bookshopNpcs.map((npc) => npc.image) : []),
    ...((isCaveInterior || isSiblingPursuitActive()) ? [siblingsSprite] : []),
    ...(isMusicShopInterior ? [...musicHouseNpcs.map((npc) => npc.image), musicDjMachine] : []),
    ...(isGymInterior ? [gymGloves, ...gymNpcs.map((npc) => npc.image)] : []),
    ...cinemaNpcs.map((npc) => npc.image),
    ...(timCinemaSeat ? [timCinemaSeat] : []),
  ];
  const startDeferredAssets = (): void => {
    // First paint the playable room; extra animation poses and the film can follow.
    requestAnimationFrame(() => {
      for (const { image, source } of deferredImages) {
        image.fetchPriority = 'low';
        image.src = interiorBackgroundSource(source);
        void loadInteriorImage(image).catch(error => console.warn(error));
      }
      if (cinemaFilm) {
        cinemaFilm.src = `../${CINEMA_FILM_SOURCE}`;
        void cinemaFilm.play().catch(() => {});
      }
    });
  };
  return { cavePlayerChair, interior, interiorFrames, collisionMask, doorOverlay, spriteSheet, ghostSpriteSheet, noelSprite, gardenPanda, diaryRoomNpcs, siblingsSprite, musicDjMachine, gymGloves, bookshopNpcs, musicHouseNpcs, gymNpcs, studioNpcs, cinemaNpcs, timCinemaSeat, cinemaFilm, requiredImages, startDeferredAssets };
}
