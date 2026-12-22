/** Runs `apply` only when the value differs from last time, so an idle frame never touches the page. */
export function memo<T>(apply: (value: T) => void): (value: T) => void {
  let last: T, set = false;
  return (value) => {
    if (set && Object.is(last, value)) return;
    last = value;
    set = true;
    apply(value);
  };
}

type Child = Node | string | null;

export function h<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', ...children: Child[]): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  if (className) el.className = className;
  el.append(...children.filter((c) => c !== null));
  return el;
}

/** `svg` is always a constant from icons.ts, never text from outside. */
export function pic(svg: string, className = ''): HTMLSpanElement {
  const el = h('span', `pw-pic ${className}`);
  el.innerHTML = svg;
  el.setAttribute('aria-hidden', 'true');
  return el;
}

/** Buttons carry what they do. index.ts decides when a press counts. */
export type PressButton = HTMLButtonElement & { onPress?: () => void };

export function button(className: string, onPress: () => void, ...children: Child[]): PressButton {
  const el = h('button', `pw-btn ${className}`, ...children) as PressButton;
  el.type = 'button';
  el.onPress = onPress;
  return el;
}

export interface Bar { readonly el: HTMLElement; readonly set: (share: number) => void }

export function bar(className: string): Bar {
  const fill = h('i'), ghost = h('b');
  const el = h('span', `pw-bar ${className}`, ghost, fill);
  el.setAttribute('aria-hidden', 'true');
  return { el, set: memo((v) => { fill.style.transform = ghost.style.transform = `scaleX(${v})`; }) };
}

export const setText = (el: HTMLElement) => memo<string | number>((v) => { el.textContent = String(v); });
export const setClass = (el: HTMLElement, name: string) => memo<boolean>((on) => { el.classList.toggle(name, on); });
/** Hidden from sight, touch, keyboard and screen readers in one go. */
export const setShown = (el: HTMLElement) => memo<boolean>((on) => { el.hidden = !on; });
export const setInert = (el: HTMLElement) => memo<boolean>((on) => { el.inert = on; });
