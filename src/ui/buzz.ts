/** Shakes the phone. Before the first touch the browser refuses and complains, so it is not asked. */
export function buzz(pattern: number | number[]): void {
  if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(pattern);
}
