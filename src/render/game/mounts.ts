import type Phaser from 'phaser';
import { getMountArt } from '../../art/registry';
import { svgDataUri } from '../../art/svg';
import { ART_W, type Bolt } from '../../contracts/art';
import type { WeaponId } from '../../contracts/ids';
import { registerCanvas, type Puppet } from '../artTextures';

const BOX = 60, FOOT = 54, POP = 0.34;
/** Small enough that his own suit and gun stay the main thing. */
const SIZE = 0.68;
type Rank = 1 | 2 | 3 | 4 | 5;
interface Carried { readonly weapon: WeaponId; readonly rank: number }
interface Mount { weapon: WeaponId; rank: number; image: Phaser.GameObjects.Image | null; pop: number }

/** How large a device is drawn `left` seconds before it has settled: it lands oversized and snaps onto its bracket. */
export function popScale(left: number): number {
  const t = Math.max(0, Math.min(1, left / POP));
  return 1 + t * t * 1.1;
}

/** The weapons of this run, bolted onto Rusty. Each one shows its rank, so every upgrade can be seen on him. */
export class Mounts {
  private readonly held: Mount[] = [];
  /** Counts up with every run, so that a picture that arrives late never lands on the next one. */
  private run = 0;

  constructor(private readonly scene: Phaser.Scene, private readonly puppet: Puppet, private readonly bolts: readonly Bolt[], private readonly k: number, private readonly density: number) {}

  clear(): void {
    this.run++;
    for (const mount of this.held) mount.image?.destroy();
    this.held.length = 0;
  }

  /** `weapons` without the gun in his hand. Cheap when nothing changed, so it may be called every frame. */
  carry(weapons: readonly Carried[], from: number, skip: number, still: boolean): void {
    let place = 0;
    for (let i = from; i < weapons.length && place < this.bolts.length; i++) {
      if (i === skip) continue;
      const { weapon, rank } = weapons[i]!, spot = place++, now = this.held[spot];
      if (now?.weapon === weapon && now.rank === rank) continue;
      const mount: Mount = now ?? { weapon, rank, image: null, pop: 0 };
      mount.weapon = weapon; mount.rank = rank;
      this.held[spot] = mount;
      void this.fit(mount, spot, this.run, still);
    }
  }

  private async fit(mount: Mount, place: number, run: number, still: boolean): Promise<void> {
    const { weapon, rank } = mount, key = `mount-${weapon}-${rank}`;
    if (!this.scene.textures.exists(key)) {
      const picture = new Image(BOX, BOX), side = Math.ceil(BOX * SIZE * this.density);
      picture.src = svgDataUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${BOX} ${BOX}" width="${BOX}" height="${BOX}">${getMountArt(weapon, Math.min(5, rank) as Rank).svg}</svg>`);
      // A missing picture costs a decoration, never the run.
      try { await picture.decode(); } catch { return; }
      if (!this.scene.textures.exists(key)) {
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = side;
        canvas.getContext('2d')!.drawImage(picture, 0, 0, side, side);
        registerCanvas(this.scene, key, canvas);
      }
    }
    if (run !== this.run || mount.weapon !== weapon || mount.rank !== rank || !this.puppet.active) return;
    const spot = this.bolts[place]!;
    if (!mount.image) {
      mount.image = this.scene.add.image(0, 0, key).setOrigin(0.5, FOOT / BOX);
      const under = this.puppet.parts.get(spot.over);
      if (under) this.puppet.addAt(mount.image, this.puppet.getIndex(under) + 1); else this.puppet.add(mount.image);
    }
    mount.image.setTexture(key).setRotation(spot.turn * Math.PI / 180);
    mount.pop = still ? 0 : POP;
  }

  draw(dt: number, x: number, y: number, kick: number): void {
    for (let place = 0; place < this.held.length; place++) {
      const { image } = this.held[place]!, spot = this.bolts[place]!, mount = this.held[place]!;
      if (!image) continue;
      mount.pop = Math.max(0, mount.pop - dt);
      image.setPosition((spot.x - ART_W / 2) * this.k + x, (spot.y - 228) * this.k + y + kick)
        .setDisplaySize(BOX * SIZE * this.k * popScale(mount.pop), BOX * SIZE * this.k * popScale(mount.pop));
    }
  }
}
