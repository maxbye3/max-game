import { drawGlassGround } from '../powers/stephanie/glass-render.js';
import { isAbsintheActive } from '../powers/jason/absinthe-power.js';
import { drawAbsinthePerformer, drawAbsintheWobble } from '../powers/jason/absinthe-render.js';
import { hasCaveTransformation } from '../core/cave-transformation.js';
import type { InteriorSiblingChase } from './interior-sibling-chase.js';
import { updateLucyPointerView } from '../powers/lucy/lucy-power-input.js';
import { drawTimPower, drawTimPowerGround, drawTimWorld } from '../powers/tim/tim-power-render.js';
import { drawSamPower, drawSamVictimEffects, drawSamWorldOverlay, drawSamTerrain, drawSamGround } from '../powers/sam/sam-power-render.js';
import { drawReiTerrain, drawReiGround, drawReiWorld } from '../powers/rei/rei-power-render.js';
import { drawNoelTerrain, drawNoelGround, drawNoelWorld } from '../powers/noel/noel-power-render.js';
import { drawAliceWorld } from '../powers/alice/alice-power-render.js';
import { drawMikeTerrain, drawMikeGround, drawMikeWorld } from '../powers/mike/mike-power-render.js';
import { drawLucyGround, drawLucyWorld } from '../powers/lucy/lucy-power-render.js';
import { drawKatieTerrain, drawKatieGround, drawKatieWorld } from '../powers/katie/katie-power-render.js';
import { drawJulianTerrain, drawJulianGround, drawJulianWorld } from '../powers/julian/julian-power-render.js';
import { drawJuTerrain, drawJuGround, drawJuWorld } from '../powers/ju/ju-power-render.js';
import { drawSuzanneGround } from '../powers/suzanne/suzanne-power-render.js';
import { drawJoeTerrain, drawJoeGround, drawJoeWorld } from '../powers/joe/joe-power-render.js';
import { drawHelenGround, drawHelenTerrain, drawHelenWorld } from '../powers/helen/helen-power-render.js';
import { drawGeorgiaGround, drawGeorgiaSky } from '../powers/georgia/georgia-power-render.js';
import { withCharacterPowers } from '../powers/shared/character-power-render.js';
import { drawDanPlayer, drawDanWorld } from '../powers/dan/dan-power-render.js';
import { drawChrisPlayer, drawChrisWorld } from '../powers/chris/chris-power-render.js';
import { drawBochraFloor, drawBochraLights } from '../powers/bochra/bochra-power-render.js';
import { drawColander } from '../core/colander.js';
import { CAVE_SIBLINGS, CaveSiblingsController } from './cave-siblings.js';
import { interiorRenderAssets, preparedBackground } from './render-assets.js';
import { SHOW_COLLISION_SHAPES } from '../core/config.js';
import { canvas, context } from '../core/dom.js';
import { InteriorCollision } from './interior-collision.js';
import { InteriorDoorsController } from './interior-doors.js';
import { drawSceneryNpcs } from './interior-scenery-npcs.js';
import { drawMaddyTeaPower, drawMaddyTeaWorldOverlay } from '../powers/maddy/maddy-tea-power.js';
import { drawOscarPower, drawOscarWorldBites, drawOscarTerrain, drawOscarWorld } from '../powers/oscar/oscar-power-render.js';
import { isOscarEaten } from '../powers/oscar/oscar-power.js';
import { drawAlexResurrection } from '../powers/alex-s/alex-s-power-render.js';
import { drawAndyPlayer, drawAndyWorld } from '../powers/andy/andy-world-power.js';
import { LucyController } from '../characters/lucy/lucy.js';
import { getPlayerSpriteFrame } from '../core/player-sprite.js';
import { getPlayerBody } from '../core/player-body.js';
import { getGhostSpriteFrame, getGhostSpriteSheet } from '../core/ghost-sprite.js';
import { getWheldonPlayerSpriteFrame, isWheldonPlayerSpriteEnabled } from '../core/player-sprite-test.js';
import { ART_STUDIO_WALLS, CAVE_COLANDER, CAVE_WALLS, DOUGHNUT_SHOP_WALLS, JOSH, NOEL } from './interior-scenes.js';
import type { Direction } from '../core/types.js';
import type { InteriorScene } from './interior-scenes.js';
import type { InteriorSceneryNpc } from './interior-scenery-npcs.js';

// Painted audience positions at the front edge of each row of chairs.
const CINEMA_AUDIENCE_SEATS = [
  [148, 347], [214, 347], [274, 347],
  [149, 446], [214, 446], [275, 446],
] as const;

interface InteriorRenderOptions {
  cavePlayerChair: HTMLImageElement | null;
  siblingChase: InteriorSiblingChase | null;
  scene: InteriorScene;
  player: { x: number; y: number; direction: Direction; frame: number; animationTime: number };
  sealMode: boolean;
  collision: InteriorCollision;
  interior: HTMLImageElement; collisionMask: HTMLImageElement; doorOverlay: HTMLImageElement;
  interiorFrames: readonly HTMLImageElement[];
  spriteSheet: HTMLImageElement; ghostSpriteSheet: HTMLImageElement; noelSprite: HTMLImageElement; joshSprite: HTMLImageElement; siblingsSprite: HTMLImageElement; gardenPanda: HTMLImageElement;
  musicDjMachine: HTMLImageElement; gymGloves: HTMLImageElement;
  timCinemaSeat: HTMLImageElement | null;
  cinemaFilm: HTMLVideoElement | null;
  diaryRoomNpcs: readonly InteriorSceneryNpc[];
  bookshopNpcs: readonly InteriorSceneryNpc[]; musicHouseNpcs: readonly InteriorSceneryNpc[]; gymNpcs: readonly InteriorSceneryNpc[]; cinemaNpcs: readonly InteriorSceneryNpc[];
  caveSiblings: CaveSiblingsController | null;
  lucy: LucyController | null;
  interiorDoors: InteriorDoorsController;
  getCaveColanderHeld: () => boolean;
}

export function createInteriorRenderer(options: InteriorRenderOptions): (timeMs: number, worldTimeMs?: number) => void {
  const { scene, player, collision, interior, collisionMask, doorOverlay, spriteSheet, noelSprite, gardenPanda, diaryRoomNpcs, joshSprite, siblingsSprite, musicDjMachine, gymGloves, bookshopNpcs, musicHouseNpcs, gymNpcs, cinemaNpcs, timCinemaSeat, caveSiblings, lucy, interiorDoors } = options;
  const SEAL_MODE = options.sealMode;
  const WORLD_WIDTH = scene.width; const WORLD_HEIGHT = scene.height;
  const isCrystalGroundBlocked = (x: number, y: number): boolean => collision.isBlocked(x, y);
  const VIEW_SCALE = 1; const PLAYER_SCALE = 2;
  const isCaveInterior = scene.kind === 'cave';
  const transformedCave = isCaveInterior && hasCaveTransformation(); const isDiaryLabInterior = scene.kind === 'diaryLab';
  const isMusicShopInterior = scene.kind === 'musicShop';
  const isGymInterior = scene.kind === 'gym'; const isBookshopInterior = scene.kind === 'bookshop'; const isPlantRoomInterior = scene.kind === 'plantRoom';
  return function draw(timeMs = 0, worldTimeMs = timeMs): void {
    const caveColanderHeld = options.getCaveColanderHeld();
    // The cave is small enough to show in full with no camera panning at all;
    // every other interior is bigger than the canvas and keeps scrolling.
    const viewportWidth = isCaveInterior ? WORLD_WIDTH : Math.min(WORLD_WIDTH, canvas.width / VIEW_SCALE);
    const viewportHeight = isCaveInterior ? WORLD_HEIGHT : Math.min(WORLD_HEIGHT, canvas.height / VIEW_SCALE);
    const cameraX = Math.round(Math.max(0, Math.min(WORLD_WIDTH - viewportWidth, player.x - viewportWidth / 2)));
    const cameraY = Math.round(Math.max(0, Math.min(WORLD_HEIGHT - viewportHeight, player.y - viewportHeight / 2)));
    // Stretch the viewport to fill the canvas on both axes so a world smaller
    // than the canvas (the cave) shows in full with no letterboxed black bars.
    const scaleX = canvas.width / viewportWidth;
    const scaleY = canvas.height / viewportHeight;
    updateLucyPointerView(cameraX, cameraY, scaleX, scaleY);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#0b0d0d';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.save();
    const backgroundLayout = preparedBackground(scene.backgroundSource);
    const sourceScaleX = backgroundLayout?.scaleX ?? scene.sourceScale;
    const sourceScaleY = backgroundLayout?.scaleY ?? scene.sourceScale;
    const animatedBackground = scene.backgroundAnimation && options.interiorFrames.length > 0
      ? options.interiorFrames[Math.floor(timeMs / scene.backgroundAnimation.frameDurationMs) % options.interiorFrames.length]!
      : interior;
    context.drawImage(
      animatedBackground.complete && animatedBackground.naturalWidth > 0 ? animatedBackground : interior,
      cameraX * sourceScaleX,
      cameraY * sourceScaleY,
      viewportWidth * sourceScaleX,
      viewportHeight * sourceScaleY,
      0,
      0,
      viewportWidth * scaleX,
      viewportHeight * scaleY,
    );
    const film = options.cinemaFilm;
    if (film && film.readyState >= 2 && film.videoWidth > 0) {
      // Show the entire film, leaving the painted screen visible on either side.
      const screenX = 115; const screenY = 133; const screenWidth = 277; const screenHeight = 84;
      const fit = Math.min(screenWidth / film.videoWidth, screenHeight / film.videoHeight);
      const width = film.videoWidth * fit; const height = film.videoHeight * fit;
      context.drawImage(film,
        (screenX + (screenWidth - width) / 2 - cameraX) * scaleX,
        (screenY + (screenHeight - height) / 2 - cameraY) * scaleY,
        width * scaleX, height * scaleY);
    }
    if (timCinemaSeat) {
      // Replace only the front-row occupant; retain the original cinema artwork.
      const seatX = 188; const seatY = 298; const seatWidth = 52; const seatHeight = 54;
      const sourceScale = timCinemaSeat.naturalWidth / WORLD_WIDTH;
      context.drawImage(
        timCinemaSeat,
        seatX * sourceScale, seatY * sourceScale, seatWidth * sourceScale, seatHeight * sourceScale,
        (seatX - cameraX) * scaleX, (seatY - cameraY) * scaleY, seatWidth * scaleX, seatHeight * scaleY,
      );
    }
    if (scene.kind === 'cinema' && isAbsintheActive(timeMs)) {
      CINEMA_AUDIENCE_SEATS.forEach(([x, y], seat) => {
        drawAbsinthePerformer(context, (x - cameraX) * scaleX, (y - cameraY) * scaleY, 48 * scaleY, `cinema-seat-${seat}`, timeMs);
      });
    }
    if (scene.kind === 'plantRoom' && gardenPanda.complete && gardenPanda.naturalWidth > 0) {
      // Sit the panda on the stool beside Lucy in the plant room.
      const x = 385; const baselineY = 285; const width = 28; const height = 34;
      context.drawImage(
        gardenPanda,
        Math.round((x - cameraX - width / 2) * scaleX),
        Math.round((baselineY - cameraY - height) * scaleY),
        width * scaleX,
        height * scaleY,
      );
    }
    drawOscarTerrain(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawReiTerrain(context, timeMs, cameraX, cameraY, scaleX, scaleY);
    drawSamTerrain(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawHelenTerrain(context, timeMs);
    drawJoeTerrain(context, timeMs);
    drawJuTerrain(context, timeMs);
    drawJulianTerrain(context, timeMs);
    drawKatieTerrain(context, timeMs);
    drawNoelTerrain(context, timeMs);
    drawNoelGround(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawMikeTerrain(context, timeMs);
    drawMikeGround(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawLucyGround(context, cameraX, cameraY, timeMs, scaleX, scaleY, scene.doors);
    drawKatieGround(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawJulianGround(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawJuGround(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawSuzanneGround(context, player, cameraX, cameraY, timeMs, isCrystalGroundBlocked, scaleX, scaleY);
    drawGlassGround(context, player, cameraX, cameraY, timeMs, isCrystalGroundBlocked, scaleX, scaleY);
    drawJoeGround(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawHelenGround(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawReiGround(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawSamGround(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawTimPowerGround(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    context.save();
    context.scale(scaleX, scaleY);
    drawOscarWorldBites(context, cameraX, cameraY, timeMs);
    drawBochraFloor(context, cameraX, cameraY, timeMs);
    drawGeorgiaGround(context, cameraX, cameraY, timeMs);
    context.restore();
    if (isCaveInterior && !isOscarEaten('siblings')) {
      // The background art bakes in a colander graphic that the darkness
      // overlay would otherwise dim; always erase it here and redraw it (below,
      // after the overlay) so it stays fully lit like the player.
      context.fillStyle = '#0b0d0d';
      context.fillRect(
        (CAVE_COLANDER.eraseX - cameraX) * scaleX,
        (CAVE_COLANDER.eraseY - cameraY) * scaleY,
        CAVE_COLANDER.eraseWidth * scaleX,
        CAVE_COLANDER.eraseHeight * scaleY,
      );
    }
    if (isCaveInterior && !options.siblingChase && !isOscarEaten('siblings')) {
      const frame = caveSiblings?.isEntering
        ? interiorRenderAssets.siblings.walk[caveSiblings.walkFrame]
        : interiorRenderAssets.siblings.idle;
      if (frame) {
        const [sourceX, sourceY, sourceWidth, sourceHeight] = frame;
        withCharacterPowers(context, (CAVE_SIBLINGS.x - cameraX) * scaleX, ((caveSiblings?.y ?? CAVE_SIBLINGS.endY + (transformedCave ? 28 : 0)) - cameraY) * scaleY, CAVE_SIBLINGS.height * scaleY, 'siblings', () => context.drawImage(
          siblingsSprite,
          sourceX,
          sourceY,
          sourceWidth,
          sourceHeight,
          Math.round((CAVE_SIBLINGS.x - cameraX - CAVE_SIBLINGS.width / 2) * scaleX),
          Math.round(((caveSiblings?.y ?? CAVE_SIBLINGS.endY + (transformedCave ? 28 : 0)) - cameraY - CAVE_SIBLINGS.height) * scaleY),
          CAVE_SIBLINGS.width * scaleX,
          CAVE_SIBLINGS.height * scaleY,
        ), timeMs);
      }
    }
    if (isDiaryLabInterior) drawSceneryNpcs(context, diaryRoomNpcs, cameraX, cameraY, scaleX, scaleY, timeMs);
    if (scene.kind === 'mansion' && !isOscarEaten('noel')) {
      withCharacterPowers(context, (NOEL.x - cameraX) * scaleX, (NOEL.y - cameraY) * scaleY, NOEL.height * scaleY, 'noel', () => context.drawImage(
        noelSprite,
        Math.round((NOEL.x - cameraX - NOEL.width / 2) * scaleX),
        Math.round((NOEL.y - cameraY - NOEL.height) * scaleY),
        NOEL.width * scaleX,
        NOEL.height * scaleY,
      ), timeMs);
    }
    if (scene.kind === 'artStudio' && !isOscarEaten('josh')) {
      withCharacterPowers(context, (JOSH.x - cameraX) * scaleX, (JOSH.y - cameraY) * scaleY, JOSH.height * scaleY, 'josh', () => context.drawImage(
        joshSprite,
        Math.round((JOSH.x - cameraX - JOSH.width / 2) * scaleX),
        Math.round((JOSH.y - cameraY - JOSH.height) * scaleY),
        JOSH.width * scaleX,
        JOSH.height * scaleY,
      ), timeMs);
    }
    if (isMusicShopInterior) {
      drawSceneryNpcs(context, musicHouseNpcs, cameraX, cameraY, scaleX, scaleY, worldTimeMs);
    }
    if (isGymInterior) {
      context.drawImage(gymGloves, Math.round((292 - cameraX) * scaleX + 50), Math.round((270 - cameraY - 195) * scaleY), 50 * scaleX, 81 * scaleY);
      drawSceneryNpcs(context, gymNpcs, cameraX, cameraY, scaleX, scaleY, worldTimeMs);
    }
    if (isBookshopInterior) drawSceneryNpcs(context, bookshopNpcs, cameraX, cameraY, scaleX, scaleY);
    if (scene.kind === 'cinema') drawSceneryNpcs(context, cinemaNpcs, cameraX, cameraY, scaleX, scaleY, worldTimeMs);
    if (isPlantRoomInterior) drawSceneryNpcs(context, [{ id: 'lucy', x: 355, y: 350, width: 42, height: 75, image: lucy!.sprite }], cameraX, cameraY, scaleX, scaleY);
    if (SHOW_COLLISION_SHAPES) {
      context.save();
      context.globalAlpha = 0.55;
      if (isCaveInterior || scene.kind === 'artStudio' || scene.kind === 'doughnutShop') {
        context.fillStyle = '#005cff';
        const walls = isCaveInterior ? CAVE_WALLS : scene.kind === 'doughnutShop' ? DOUGHNUT_SHOP_WALLS : ART_STUDIO_WALLS;
        for (const [wallX, wallY, wallWidth, wallHeight] of walls) {
          context.fillRect(
            (wallX - cameraX) * scaleX,
            (wallY - cameraY) * scaleY,
            wallWidth * scaleX,
            wallHeight * scaleY,
          );
        }
      } else if (isMusicShopInterior || isGymInterior || isBookshopInterior || scene.kind === 'mansion' || scene.kind === 'plantRoom') {
        context.fillStyle = '#005cff';
        const firstColumn = Math.max(0, Math.floor(cameraX / collision.cellSize));
        const lastColumn = Math.min(collision.columns - 1, Math.ceil((cameraX + viewportWidth) / collision.cellSize));
        const firstRow = Math.max(0, Math.floor(cameraY / collision.cellSize));
        const lastRow = Math.min(collision.rows - 1, Math.ceil((cameraY + viewportHeight) / collision.cellSize));
        for (let row = firstRow; row <= lastRow; row += 1) {
          for (let column = firstColumn; column <= lastColumn; column += 1) {
            const x = column * collision.cellSize;
            const y = row * collision.cellSize;
            if (!collision.isBlocked(x + collision.cellSize / 2, y + collision.cellSize / 2)) continue;
            context.fillRect(
              (x - cameraX) * scaleX,
              (y - cameraY) * scaleY,
              collision.cellSize * scaleX,
              collision.cellSize * scaleY,
            );
          }
        }
      } else {
        const collisionSourceScale = 1;
        context.drawImage(
          collisionMask,
          cameraX * collisionSourceScale,
          cameraY * collisionSourceScale,
          viewportWidth * collisionSourceScale,
          viewportHeight * collisionSourceScale,
          0,
          0,
          canvas.width,
          canvas.height,
        );
      }
      context.restore();
    }
    if (isCaveInterior) {
      // Darken the environment and the siblings but never the player, who
      // should stay fully visible regardless of how dark the cave gets.
      context.save();
      context.globalAlpha = caveSiblings?.darknessAlpha ?? ((options.siblingChase || transformedCave) ? 0.68 : 0.2);
      context.fillStyle = '#000';
      context.fillRect(0, 0, viewportWidth * scaleX, viewportHeight * scaleY);
      context.restore();
    }
    if (options.cavePlayerChair) {
      context.drawImage(options.cavePlayerChair, (284 - cameraX) * scaleX, (136 - cameraY) * scaleY, 72 * scaleX, 72 * scaleY);
      context.save();
      context.translate((320 - cameraX) * scaleX, (146 - cameraY) * scaleY);
      context.rotate(Math.PI);
      drawColander(context, 0, -11 * scaleY, Math.min(scaleX, scaleY));
      context.restore();
    }
    if (isCaveInterior && !caveColanderHeld && !transformedCave) {
      drawColander(
        context,
        Math.round((CAVE_COLANDER.x - cameraX) * scaleX),
        Math.round((CAVE_COLANDER.eraseY + 12 - cameraY) * scaleY),
        Math.min(scaleX, scaleY),
      );
    }
    const wheldonPlayer = getPlayerBody() === 'alex-s' || (getPlayerBody() === 'player' && isWheldonPlayerSpriteEnabled());
    const ghostMode = getPlayerBody() === 'ghost';
    const ghostWheldonPlayer = ghostMode && isWheldonPlayerSpriteEnabled();
    const alexFrame = getWheldonPlayerSpriteFrame(player.direction, player.animationTime, ghostWheldonPlayer);
    const variant = ghostWheldonPlayer ? 'ghost-wheldon' : ghostMode ? 'ghost' : wheldonPlayer ? 'alex-s' : SEAL_MODE ? 'seal' : 'default';
    if (canvas.dataset.playerVariant !== variant) canvas.dataset.playerVariant = variant;
    const baseSpriteFrame = ghostMode && !ghostWheldonPlayer
      ? getGhostSpriteFrame(player.direction, player.frame, PLAYER_SCALE)
      : wheldonPlayer || ghostWheldonPlayer
      ? { ...alexFrame, width: alexFrame.width * PLAYER_SCALE, height: alexFrame.height * PLAYER_SCALE }
      : getPlayerSpriteFrame(SEAL_MODE, player.direction, player.frame, PLAYER_SCALE);
    const spriteFrame = wheldonPlayer || ghostWheldonPlayer
      ? { ...baseSpriteFrame, width: Math.round(baseSpriteFrame.width * 0.75), height: Math.round(baseSpriteFrame.height * 0.75) }
      : baseSpriteFrame;
    const { sourceX, sourceY, sourceWidth, sourceHeight, width, height, baselineOffset } = spriteFrame;
    withCharacterPowers(context, (player.x - cameraX) * scaleX, (player.y - cameraY) * scaleY, height * scaleY, 'player', () => context.drawImage(
      ghostMode && !ghostWheldonPlayer ? getGhostSpriteSheet(options.ghostSpriteSheet) : spriteSheet,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      Math.round((player.x - cameraX - width / 2) * scaleX),
      Math.round((player.y - cameraY - height + baselineOffset) * scaleY),
      width * scaleX,
      height * scaleY,
    ), timeMs);
    if (caveColanderHeld) {
      drawColander(
        context,
        Math.round((player.x - cameraX + 19) * scaleX),
        Math.round((player.y - cameraY - 30) * scaleY),
        Math.min(scaleX, scaleY),
      );
    }
    interiorDoors.drawOverlay(context, doorOverlay, cameraX, cameraY, scaleX);
    if (isMusicShopInterior) context.drawImage(
      musicDjMachine,
      Math.round((247 - cameraX) * scaleX),
      Math.round((254 - cameraY) * scaleY),
      48 * scaleX,
      30 * scaleY,
    );
    context.restore();
    const pursuer = options.siblingChase;
    if (pursuer && pursuer.phase !== 'waiting' && siblingsSprite.complete && siblingsSprite.naturalWidth) {
      const frames = interiorRenderAssets.siblings.walk;
      const frame = pursuer.phase === 'chasing' ? frames[pursuer.frame % frames.length] ?? interiorRenderAssets.siblings.idle : interiorRenderAssets.siblings.idle;
      if (isAbsintheActive(timeMs)) {
        drawAbsinthePerformer(context, (pursuer.x - cameraX) * scaleX, (pursuer.y - cameraY) * scaleY, 44 * scaleY, 'siblings', timeMs);
      } else {
        context.drawImage(siblingsSprite, frame[0], frame[1], frame[2], frame[3],
          (pursuer.x - cameraX - 28) * scaleX, (pursuer.y - cameraY - 44) * scaleY, 56 * scaleX, 44 * scaleY);
      }
    }
    drawMaddyTeaWorldOverlay(context, timeMs);
    drawAndyWorld(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawBochraLights(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawChrisWorld(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawDanWorld(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawGeorgiaSky(context, timeMs);
    drawHelenWorld(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawJoeWorld(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawJuWorld(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawJulianWorld(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawOscarWorld(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawReiWorld(context, cameraX, cameraY, timeMs, scaleX, scaleY, height);
    drawSamVictimEffects(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawSamWorldOverlay(context, timeMs);
    drawNoelWorld(context, cameraX, cameraY, timeMs, scaleX, scaleY, height);
    drawMikeWorld(context, cameraX, cameraY, timeMs, scaleX, scaleY, height);
    drawLucyWorld(context, cameraX, cameraY, timeMs, scaleX, scaleY);
    drawKatieWorld(context, cameraX, cameraY, timeMs, scaleX, scaleY, height);
    context.save();
    context.scale(scaleX, scaleY);
    drawMaddyTeaPower(context, player.x - cameraX, player.y - cameraY, height, timeMs);
    drawSamPower(context, player.x - cameraX, player.y - cameraY, height, timeMs);
    drawTimPower(context, player.x - cameraX, player.y - cameraY, timeMs, height);
    drawOscarPower(context, player.x - cameraX, player.y - cameraY, height, timeMs, player.direction.endsWith('Left') || player.direction === 'left');
    drawAndyPlayer(context, player.x - cameraX, player.y - cameraY, height, timeMs);
    drawChrisPlayer(context, player.x - cameraX, player.y - cameraY, height, timeMs, player.direction.endsWith('Left') || player.direction === 'left');
    drawDanPlayer(context, player.x - cameraX, player.y - cameraY, height, timeMs);
    context.restore();
    drawTimWorld(context, (player.x - cameraX) * scaleX, (player.y - cameraY) * scaleY, timeMs, height * scaleY);
    drawAlexResurrection(context, (player.x - cameraX) * scaleX, (player.y - cameraY) * scaleY, timeMs, scaleX, scaleY);
    drawAliceWorld(context, cameraX, cameraY, timeMs, scaleX, scaleY, height);
    drawAbsintheWobble(context, timeMs);
  }
}
