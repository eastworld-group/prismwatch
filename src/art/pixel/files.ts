/** The built pictures as addresses the page can load. Only the browser build knows this, so tools read the manifest alone. */
const sheets = import.meta.glob<string>('./sheets/*.png', { eager: true, query: '?url', import: 'default' });
const worlds = import.meta.glob<string>('./worlds/*.jpg', { eager: true, query: '?url', import: 'default' });

export const sheetFile = (name: string): string | undefined => sheets[`./sheets/${name}.png`];
export const worldFile = (image: string): string | undefined => worlds[`./worlds/${image}.jpg`];

const held = new Map<string, Promise<HTMLImageElement>>();
/** Loads and decodes a picture once. A failure is forgotten, so the next call tries again. */
export function picture(url: string): Promise<HTMLImageElement> {
  let job = held.get(url);
  if (!job) {
    const image = new Image();
    image.src = url;
    job = image.decode().then(() => image);
    held.set(url, job);
    job.catch(() => held.delete(url));
  }
  return job;
}
