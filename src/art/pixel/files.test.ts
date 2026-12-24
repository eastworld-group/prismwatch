import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { inTime, picture, release, sheetFile, worldFile } from './files';

const made: { src: string; done: () => void; fail: () => void }[] = [];
class Picture {
  src = '';
  decode(): Promise<void> {
    return new Promise((done, fail) => { made.push({ src: this.src, done, fail: () => fail(new Error('gone')) }); });
  }
}
beforeEach(() => { made.length = 0; vi.stubGlobal('Image', Picture); vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

it('keeps the decoded pictures of two worlds, the ones asked for last', async () => {
  const [first, second, third] = ['01-slums', '02-town', '03-highcity'].map((name) => worldFile(name)!), sheet = sheetFile('battle')!;
  const jobs = [sheet, first!, second!].map((url) => picture(url));
  made.forEach((image) => image.done());
  const old = await Promise.all(jobs);
  expect(await picture(first!)).toBe(old[1]);
  void picture(third!);
  expect(made).toHaveLength(4);
  // The second was asked for longest ago. The first and every sheet are still there.
  expect(await picture(sheet)).toBe(old[0]);
  expect(await picture(first!)).toBe(old[1]);
  void picture(second!);
  expect(made).toHaveLength(5);
  release(sheet);
  void picture(sheet);
  expect(made).toHaveLength(6);
});

it('asks again after a failure, and after a picture that never came', async () => {
  const job = picture('a');
  made[0]!.fail();
  await expect(job).rejects.toThrow('gone');
  const hung = picture('a'), said = expect(hung).rejects.toThrow('did not come');
  expect(made).toHaveLength(2);
  await vi.advanceTimersByTimeAsync(31_000);
  await said;
  void picture('a');
  expect(made).toHaveLength(3);
});

it('waits for a job no longer than told', async () => {
  const never = new Promise(() => {}), short = inTime(never, 50);
  await vi.advanceTimersByTimeAsync(60);
  expect(await short).toBe(false);
  expect(await inTime(Promise.resolve(), 50)).toBe(true);
  expect(await inTime(Promise.reject(new Error('x')), Infinity)).toBe(false);
});
