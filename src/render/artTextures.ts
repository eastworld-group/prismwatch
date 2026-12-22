import type Phaser from 'phaser';
import { ART_H, ART_W, type CharacterArt } from '../contracts/art';
import { sortedParts, svgDataUri, wrapSvg } from '../art/svg';

/** Draws each part once at the size it is shown, so nothing is parsed or scaled per frame. */
export async function loadArt(scene: Phaser.Scene, art: CharacterArt, scale: number, name = art.id): Promise<void> {
  // All decoded before any is registered, so a failure leaves nothing behind.
  const drawn = await Promise.all(
    art.parts.map(async (part) => {
      const key = `${name}:${part.name}`;
      if (scene.textures.exists(key)) return null;
      const image = new Image(ART_W, ART_H);
      image.src = svgDataUri(wrapSvg(part.svg));
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = Math.ceil(ART_W * scale);
      canvas.height = Math.ceil(ART_H * scale);
      canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
      return { key, canvas };
    }),
  );
  for (const d of drawn) if (d && !scene.textures.exists(d.key)) scene.textures.addCanvas(d.key, d.canvas);
}

export type Puppet = Phaser.GameObjects.Container & {
  parts: Map<string, Phaser.GameObjects.Image>;
  /** Where the prop rests, measured from the shoulder that carries it. */
  grip: { x: number; y: number };
};

/** Builds a character whose parts turn around their joints. The container's origin is the feet. */
export function makePuppet(scene: Phaser.Scene, art: CharacterArt, height: number, name = art.id): Puppet {
  const k = height / ART_H;
  const puppet = scene.add.container(0, 0) as Puppet;
  puppet.parts = new Map();
  for (const part of sortedParts(art)) {
    const image = scene.add
      .image((part.pivot.x - ART_W / 2) * k, (part.pivot.y - 228) * k, `${name}:${part.name}`)
      .setOrigin(part.pivot.x / ART_W, part.pivot.y / ART_H)
      .setDisplaySize(ART_W * k, height);
    if (part.blend === 'add') image.setBlendMode('ADD');
    puppet.add(image);
    image.setData('rest', { x: image.x, y: image.y });
    puppet.parts.set(part.name, image);
  }
  const arm = puppet.parts.get('armFront'), prop = puppet.parts.get('prop');
  puppet.grip = arm && prop ? { x: prop.x - arm.x, y: prop.y - arm.y } : { x: 0, y: 0 };
  return puppet;
}

/** Turns the front arm and carries the prop and its light along, so the hand never slides on the handle. */
export function swingArm(puppet: Puppet, angle: number): void {
  const arm = puppet.parts.get('armFront');
  if (!arm) return;
  arm.rotation = angle;
  const { x, y } = puppet.grip, c = Math.cos(angle), s = Math.sin(angle);
  const dx = x * c - y * s - x, dy = x * s + y * c - y;
  for (const name of ['prop', 'glow']) {
    const part = puppet.parts.get(name);
    const rest = part?.getData('rest') as { x: number; y: number } | undefined;
    if (part && rest) part.setPosition(rest.x + dx, rest.y + dy);
  }
}
