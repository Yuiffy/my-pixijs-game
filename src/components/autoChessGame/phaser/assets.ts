import Phaser from "phaser";
import {
  getCharacterStyle,
  resolveUnitAbilityPortrait,
  resolveUnitPortrait,
  type CharacterStyle,
} from "../core/characterStyle";
import type { UnitId } from "../core/gameData";

export const textureKeyForUnit = (
  unitId: string,
  style: CharacterStyle = getCharacterStyle(),
) => `rift-unit:${style}:${unitId}`;
export const abilityTextureKeyForUnit = (
  unitId: string,
  style: CharacterStyle = getCharacterStyle(),
) => `rift-unit-ability:${style}:${unitId}`;
export const SUMI_LITTLE_DRAGON_TEXTURE_KEY = "rift-projectile:sumi-little-dragon";
export const SUMI_LITTLE_DRAGON_CIRCLE_TEXTURE_KEY = "rift-projectile:sumi-little-dragon-circle";
export const HAZEL_MANQU_TEXTURE_KEY = "rift-transform:hazel-manqu";
export const KOMICHI_SIGNPOST_TEXTURE_KEY = "rift-effect:komichi-signpost";

/** Only textures used to construct pooled effects block scene creation. */
export const preloadBattleTextures = (scene: Phaser.Scene) => {
  scene.load.image(SUMI_LITTLE_DRAGON_TEXTURE_KEY, "/images/livers/sumi-little-dragon.jpg");
  scene.load.image(HAZEL_MANQU_TEXTURE_KEY, "/images/livers/hazel-manqu.png");
  scene.load.image(KOMICHI_SIGNPOST_TEXTURE_KEY, "/images/autochess/effects/komichi-signpost.png");
};

export const circularTextureKeyForUnit = (
  unitId: string,
  style: CharacterStyle = getCharacterStyle(),
) => `rift-unit-circle:${style}:${unitId}`;

const CIRCULAR_PORTRAIT_SIZE = 256;

const createCircularPortraitTextures = (
  scene: Phaser.Scene,
  style: CharacterStyle,
  unitId: UnitId,
) => {
  const portrait = resolveUnitPortrait(unitId, style);
  if (portrait.portraitStyle === "sprite") return;
  const sourceKey = textureKeyForUnit(unitId, style);
  const targetKey = circularTextureKeyForUnit(unitId, style);
  if (!scene.textures.exists(sourceKey) || scene.textures.exists(targetKey)) return;

  const source = scene.textures.get(sourceKey).getSourceImage();
  if (!(source instanceof HTMLImageElement || source instanceof HTMLCanvasElement)) return;
  const sourceWidth = source.width;
  const sourceHeight = source.height;
  const cropSize = Math.min(sourceWidth, sourceHeight);
  const cropX = Math.max(0, (sourceWidth - cropSize) / 2);
  const remainingY = Math.max(0, sourceHeight - cropSize);
  const cropY = portrait.portraitFocus === "top" ? remainingY * 0.16 : remainingY / 2;
  const texture = scene.textures.createCanvas(targetKey, CIRCULAR_PORTRAIT_SIZE, CIRCULAR_PORTRAIT_SIZE);
  if (!texture) return;

  const context = texture.getContext();
  const inset = 3;
  context.clearRect(0, 0, CIRCULAR_PORTRAIT_SIZE, CIRCULAR_PORTRAIT_SIZE);
  context.save();
  context.beginPath();
  context.arc(CIRCULAR_PORTRAIT_SIZE / 2, CIRCULAR_PORTRAIT_SIZE / 2, CIRCULAR_PORTRAIT_SIZE / 2 - inset, 0, Math.PI * 2);
  context.clip();
  context.drawImage(
    source,
    cropX,
    cropY,
    cropSize,
    cropSize,
    inset,
    inset,
    CIRCULAR_PORTRAIT_SIZE - inset * 2,
    CIRCULAR_PORTRAIT_SIZE - inset * 2,
  );
  context.restore();
  texture.refresh();
};

/** Phaser and the DOM share portrait URLs. Only request units that may appear
 * on this board. A slow download must not block pointer input or rebuild slots. */
export class PortraitLoader {
  private readonly requested = new Set<string>();

  constructor(private readonly scene: Phaser.Scene) {}

  public load(ids: ReadonlySet<UnitId> | readonly UnitId[], style = getCharacterStyle()) {
    const { scene } = this;
    let queued = false;
    ids.forEach(unitId => {
      const key = textureKeyForUnit(unitId, style);
      if (this.requested.has(key) || scene.textures.exists(key)) return;
      const portrait = resolveUnitPortrait(unitId, style);
      if (!portrait.portrait) return;
      this.requested.add(key);
      if (portrait.portraitStyle !== "sprite") {
        scene.textures.once(Phaser.Textures.Events.ADD_KEY + key, () => createCircularPortraitTextures(scene, style, unitId));
      }
      scene.load.image(key, portrait.portrait);
      queued = true;
      if (unitId === "komichi") {
        scene.load.image(abilityTextureKeyForUnit(unitId, style), resolveUnitAbilityPortrait(unitId, style).portrait);
      }
    });
    if (queued && !scene.load.isLoading()) scene.load.start();
  }
}

export const createCircularProjectileTextures = (scene: Phaser.Scene) => {
  if (scene.textures.exists(SUMI_LITTLE_DRAGON_CIRCLE_TEXTURE_KEY)) return;
  if (!scene.textures.exists(SUMI_LITTLE_DRAGON_TEXTURE_KEY)) return;
  const source = scene.textures.get(SUMI_LITTLE_DRAGON_TEXTURE_KEY).getSourceImage();
  if (!(source instanceof HTMLImageElement || source instanceof HTMLCanvasElement)) return;
  const size = Math.min(source.width, source.height);
  const texture = scene.textures.createCanvas(SUMI_LITTLE_DRAGON_CIRCLE_TEXTURE_KEY, 256, 256);
  if (!texture) return;
  const context = texture.getContext();
  context.clearRect(0, 0, 256, 256);
  context.save();
  context.beginPath();
  context.arc(128, 128, 125, 0, Math.PI * 2);
  context.clip();
  context.drawImage(source, (source.width - size) / 2, (source.height - size) / 2, size, size, 3, 3, 250, 250);
  context.restore();
  texture.refresh();
};

export const createFallbackTextures = (scene: Phaser.Scene) => {
  if (scene.textures.exists("rift-fallback-unit")) return;
  const graphics = scene.make.graphics({ x: 0, y: 0 });
  graphics.fillStyle(0x263f54, 1);
  graphics.fillCircle(32, 32, 30);
  graphics.lineStyle(3, 0x8edfff, 1);
  graphics.strokeCircle(32, 32, 29);
  graphics.generateTexture("rift-fallback-unit", 64, 64);
  graphics.destroy();
};
