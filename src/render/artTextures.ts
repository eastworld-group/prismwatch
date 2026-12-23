import type Phaser from 'phaser';
import { ART_H, ART_W, type CharacterArt } from '../contracts/art';
import { sortedParts, svgDataUri, wrapSvg } from '../art/svg';

/** Keep the canvas as Phaser's re-upload source without CanvasTexture's extra ImageData copy. */
export function registerCanvas(scene: Phaser.Scene, key: string, canvas: HTMLCanvasElement): Phaser.Textures.Texture {
  const texture = scene.textures.create(key, canvas)!;
  texture.add('__BASE', 0, 0, 0, canvas.width, canvas.height);
  return texture;
}

/** Draws each part once at the size it is shown, so nothing is parsed or scaled per frame. */
export async function loadArt(scene: Phaser.Scene, art: CharacterArt, scale: number, name = art.id): Promise<void> {
  // All decoded before any is registered, so a failure leaves nothing behind.
  const drawn = await Promise.all(
    art.parts.map(async (part) => {
      const key = `${name}:${part.name}`;
      if (scene.textures.exists(key)) return null;
      const bleed = part.bleed ?? 0;
      const image = new Image(ART_W + 2 * bleed, ART_H + 2 * bleed);
      image.src = svgDataUri(wrapSvg(part.svg, bleed));
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil((ART_W + 2 * bleed) * scale);
      canvas.height = Math.ceil((ART_H + 2 * bleed) * scale);
      canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
      return { key, canvas };
    }),
  );
  for (const d of drawn) if (d && !scene.textures.exists(d.key)) registerCanvas(scene, d.key, d.canvas);
}

export type Puppet = Phaser.GameObjects.Container & { parts: Map<string, Phaser.GameObjects.Image> };

/** Builds a character whose parts turn around their joints. The container's origin is the feet. */
export function makePuppet(scene: Phaser.Scene, art: CharacterArt, height: number, name = art.id): Puppet {
  const k = height / ART_H;
  const puppet = scene.add.container(0, 0) as Puppet;
  puppet.parts = new Map();
  for (const part of sortedParts(art)) {
    const bleed = part.bleed ?? 0, w = ART_W + 2 * bleed, h = ART_H + 2 * bleed;
    const image = scene.add
      .image((part.pivot.x - ART_W / 2) * k, (part.pivot.y - 228) * k, `${name}:${part.name}`)
      .setOrigin((part.pivot.x + bleed) / w, (part.pivot.y + bleed) / h)
      .setDisplaySize(w * k, h * k);
    if (part.blend === 'add') image.setBlendMode('ADD');
    puppet.add(image);
    puppet.parts.set(part.name, image);
  }
  return puppet;
}
