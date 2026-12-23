// Runs in a browser. Turns the flat layers of a card picture into a lit relief, and renders it with a shader.
const UNITS = 96, N = 768, K = N / UNITS, PAD = 16;
const KIND = { m: 1, s: 1, b: 2, o: 3, k: 4, d: 4, f: 5, e: 5, w: 6, r: 7, h: 8 };

/** Distance to the nearest empty pixel, exact (Felzenszwalb). */
function inside(mask) {
  const INF = 1e9, d = new Float32Array(N * N), f = new Float32Array(N), v = new Int32Array(N), z = new Float32Array(N + 1);
  for (let i = 0; i < d.length; i++) d[i] = mask[i] > 0.5 ? INF : 0;
  const pass = (start, step) => {
    for (let q = 0; q < N; q++) f[q] = d[start + q * step];
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < N; q++) {
      let s;
      do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1);
      v[++k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < N; q++) { while (z[k + 1] < q) k++; d[start + q * step] = Math.min(INF, (q - v[k]) ** 2 + f[v[k]]); }
  };
  for (let x = 0; x < N; x++) pass(x, N);
  for (let y = 0; y < N; y++) pass(y * N, 1);
  for (let i = 0; i < d.length; i++) d[i] = Math.sqrt(d[i]) / K;
  return d;
}

function blur(src, r) {
  let a = src; const n = 2 * r + 1;
  for (let turn = 0; turn < 3; turn++) for (const [step, line] of [[1, N], [N, 1]]) {
    const b = new Float32Array(N * N);
    for (let j = 0; j < N; j++) {
      let sum = 0; const o = j * line;
      for (let i = -r; i <= r; i++) sum += a[o + Math.min(N - 1, Math.max(0, i)) * step];
      for (let i = 0; i < N; i++) { b[o + i * step] = sum / n; sum += a[o + Math.min(N - 1, i + r + 1) * step] - a[o + Math.max(0, i - r) * step]; }
    }
    a = b;
  }
  return a;
}

const canvas2d = Object.assign(document.createElement('canvas'), { width: N, height: N }), ctx = canvas2d.getContext('2d', { willReadFrequently: true });
async function raster(svg) {
  const img = new Image();
  img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  await img.decode();
  ctx.clearRect(0, 0, N, N); ctx.drawImage(img, 0, 0, N, N);
  const px = ctx.getImageData(0, 0, N, N).data, mask = new Float32Array(N * N);
  let any = 0;
  for (let i = 0; i < mask.length; i++) { mask[i] = px[i * 4 + 3] / 255; any += mask[i]; }
  return any > 8 ? mask : null;
}

/** Height, material and glow of a whole picture, layer upon layer. */
async function relief(svg, family) {
  const doc = new DOMParser().parseFromString(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '), 'image/svg+xml'), root = doc.documentElement;
  const box = root.getAttribute('viewBox').split(' ').map(Number)[2], k = 64 / box;
  const leaves = [...root.querySelectorAll('path,circle')];
  const own = new Uint8Array(N * N), H = new Float32Array(N * N).fill(-1), mat = new Uint8Array(N * N), dist = new Float32Array(N * N), seed = new Uint8Array(N * N);
  for (const [n, leaf] of leaves.entries()) {
    let cls = leaf.getAttribute('class') ?? leaf.parentNode.getAttribute('class') ?? 'f'; const isLine = cls.length > 1 && cls.endsWith('l'); cls = cls[0];
    // A combo shows two weapons, each in the colour of its own family.
    const mixed = leaf.closest('.mix')?.dataset.colour, fam = { red: 'fire', green: 'swarm', blue: 'ice' }[mixed] ?? leaf.closest('[data-fam]')?.dataset.fam ?? family, cut = fam === 'ice' || fam === 'force';
    const kind = mixed ? 5 : KIND[cls] ?? 5;
    leaves.forEach((o) => o.setAttribute('style', o !== leaf ? 'display:none' : isLine ? 'fill:none;stroke:#fff;stroke-linecap:round;stroke-linejoin:round' : 'fill:#fff'));
    const mask = await raster(`<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}" viewBox="0 0 ${UNITS} ${UNITS}"><g transform="translate(${PAD} ${PAD}) scale(${k})">${new XMLSerializer().serializeToString(root).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg>`);
    if (!mask) continue;
    const d = inside(mask);
    let area = 0, over = 0, sum = 0, deep = 0;
    for (let i = 0; i < d.length; i++) if (d[i] > 0) { area++; deep = Math.max(deep, d[i]); if (H[i] > 0) { over++; sum += H[i]; } }
    const lies = over > area * 0.3, under = lies ? sum / over : 0;
    for (let i = 0; i < d.length; i++) {
      const t = d[i]; if (t <= 0) continue;
      let h;
      if (kind === 4 && lies) h = Math.max(0.6, (H[i] > 0 ? H[i] : under) - Math.min(1.7, t * 2.2));
      else {
        const round = (w, top) => { const q = Math.min(1, t / w); return top * Math.sqrt(1 - (1 - q) * (1 - q)); };
        const base = lies ? under + 0.7 : kind === 4 ? 1.5 : 4;
        h = base + (kind === 5 ? cut ? Math.min(t * 0.95, 6.5) : round(Math.min(8, deep), Math.min(5.5, deep * 1.05)) : kind === 6 || kind === 8 ? round(Math.min(5, deep), Math.min(4, deep)) : kind === 7 ? round(deep, deep * 0.8) : Math.min(t, 1.5) * 1.05 + (deep > 3.4 ? 0.5 * Math.min(1, Math.max(0, (t - 2.5) * 2)) : 0));
      }
      H[i] = h; mat[i] = kind; dist[i] = t; seed[i] = (n * 37) % 255; own[i] = FAMS.indexOf(fam);
    }
  }
  // The outline is cut finer than the picture, so materials reach a little past it.
  for (let turn = 0; turn < 5; turn++) {
    const was = mat.slice();
    for (let i = N; i < was.length - N; i++) if (!was[i]) for (const o of [1, -1, N, -N]) if (was[i + o]) { mat[i] = was[i + o]; own[i] = own[i + o]; seed[i] = seed[i + o]; break; }
  }
  const solid = new Float32Array(N * N), glow = new Float32Array(N * N), red = new Float32Array(N * N), soft = H.slice();
  const shines = family === 'fire' || family === 'shock' || family === 'blast' ? 1 : 0.5;
  for (let i = 0; i < H.length; i++) { solid[i] = H[i] > 0 ? 1 : 0; if (H[i] <= 0) continue; glow[i] = mat[i] === 5 ? shines : mat[i] === 8 ? 1 : 0; red[i] = mat[i] === 7 ? 1 : 0; }
  // Smooth inside the picture only, so the outline stays sharp.
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
    const i = y * N + x; if (H[i] <= 0) continue;
    let s = 0, n = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const v = H[i + b * N + a]; if (v > 0) { s += v; n++; } }
    soft[i] = s / n;
  }
  return { H: soft, own, mat, dist, seed, shade: blur(solid, 22), near: blur(glow, 12), far: blur(glow, 44), red: blur(red, 9) };
}

const FRAG = `#version 300 es
precision highp float; precision highp int;
uniform sampler2D hTex, mTex, gTex; uniform vec2 size; uniform vec3 tints[8], deeps[8], pales[8]; uniform int home; uniform float seed;
out vec4 outColor;
const float U = 96.0;
#define tint tints[home]
#define deep deeps[home]
#define pale pales[home]
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.5; } return s; }
vec2 uvOf(vec2 p) { return p / U + 0.5; }
float H(vec2 p) { return texture(hTex, uvOf(p)).r; }
mat3 view() { float a = -0.30, b = 0.24; mat3 y = mat3(cos(a), 0, -sin(a), 0, 1, 0, sin(a), 0, cos(a)); mat3 x = mat3(1, 0, 0, 0, cos(b), sin(b), 0, -sin(b), cos(b)); return y * x; }
// A dark studio with two soft lamps and the colour of the card behind.
vec3 env(vec3 r) {
  vec3 c = mix(vec3(0.015, 0.03, 0.04), vec3(0.16, 0.21, 0.24), smoothstep(-0.4, 0.9, r.y));
  c += vec3(1.5, 1.4, 1.2) * smoothstep(0.80, 0.93, dot(r, normalize(vec3(-0.55, 0.62, 0.55))));
  c += vec3(0.55, 0.7, 0.8) * smoothstep(0.10, 0.02, abs(r.y - 0.42)) * smoothstep(-0.1, 0.5, r.x);
  c += tint * 0.9 * smoothstep(0.35, 0.95, dot(r, normalize(vec3(0.85, -0.12, 0.2))));
  return c;
}
float ggx(vec3 n, vec3 v, vec3 l, float a) { vec3 h = normalize(v + l); float nh = max(dot(n, h), 0.0), d = nh * nh * (a * a - 1.0) + 1.0; return a * a / (3.14 * d * d + 1e-4) * 0.25 / (0.3 + 0.7 * max(dot(n, v), 0.1)); }
vec3 backdrop(vec2 p) {
  float r = length(p * vec2(1.0, 0.8)), fog = fbm(p * 0.045 + seed), wisps = fbm(p * 0.11 + fog * 2.5 + seed * 1.7);
  vec3 c = mix(deep * 0.55, vec3(0.012, 0.026, 0.034), smoothstep(8.0, 58.0, r + fog * 14.0));
  c += tint * 0.17 * exp(-r * r / 700.0) * (0.45 + 1.1 * wisps);
  if (home == 0) { float up = fbm(vec2(p.x * 0.10, p.y * 0.045 - 3.0) + seed); c += vec3(1.0, 0.26, 0.05) * pow(up, 3.0) * 1.1 * smoothstep(30.0, -54.0, p.y); }
  if (home == 1) { vec2 s = p * vec2(0.075, 0.05) + p.yx * vec2(0.03, 0.0) + seed; float a = 9.0, b2 = 9.0, id2 = 0.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 o = vec2(x, y), w = floor(s) + o, d = o + vec2(hash(w), hash(w + 7.3)) - fract(s); float l = dot(d, d); if (l < a) { b2 = a; a = l; id2 = hash(w + 3.1); } else if (l < b2) b2 = l; } float edge = sqrt(b2) - sqrt(a), out2 = smoothstep(16.0, 50.0, r); c *= 0.72 + 0.55 * id2; c += (pale * 0.16 * smoothstep(0.07, 0.0, edge) + tint * 0.16 * id2 * id2) * out2; }
  if (home == 2) { for (int i = 0; i < 3; i++) { float x = (float(i) - 1.0) * 24.0 + (fbm(vec2(p.y * 0.07, float(i) * 9.0 + seed)) - 0.5) * 34.0; float d = abs(p.x - x); c += tint * (0.05 / (0.25 + d) + 0.10 * exp(-d * 0.4)) * (0.35 + 0.65 * noise(vec2(p.y * 0.1, float(i) + seed))); } }
  if (home == 3) { float a = atan(p.y, p.x), ray = pow(noise(vec2(a * 7.0 + seed * 3.0, 1.0)), 3.0); c += tint * 0.42 * ray * exp(-r / 34.0); }
  if (home == 4) { vec2 q = p + vec2(p.y * 0.22, 0.0); float s = pow(noise(vec2(q.x * 0.36 + seed * 5.0, 2.0)), 5.0); c += tint * 0.5 * s * smoothstep(56.0, -40.0, p.y); }
  if (home == 5) { float g = min(abs(fract(r / 11.0) - 0.5), 1.0); c += tint * 0.13 * smoothstep(0.06, 0.0, g) * smoothstep(54.0, 14.0, r); vec2 g2 = abs(fract(p / 9.0) - 0.5); c += tint * 0.05 * smoothstep(0.47, 0.5, max(g2.x, g2.y)); }
  if (home == 6) { float x = floor(p.x / 5.0), top = -30.0 + 15.0 * hash(vec2(x, 3.0)) ; if (p.y < top) { c = mix(c, vec3(0.012, 0.03, 0.036), 0.85); vec2 w = fract(vec2(p.x / 1.7, p.y / 2.3)); if (hash(floor(vec2(p.x / 1.7, p.y / 2.3))) > 0.86 && w.x > 0.35 && w.y > 0.4) c += vec3(1.0, 0.72, 0.36) * 0.13; } float dome = abs(length(p - vec2(0.0, -34.0)) - 47.0); c += tint * 0.10 / (0.5 + dome); }
  // Sparks out of focus.
  for (int i = 0; i < 16; i++) { vec2 q = vec2(hash(vec2(float(i), seed)), hash(vec2(seed, float(i) + 7.0))) * vec2(74.0, 112.0) - vec2(37.0, 56.0); float s = 0.22 + 1.1 * pow(hash(vec2(float(i) * 1.7, seed + 2.0)), 4.0), d = length(p - q); c += mix(tint, pale, 0.4) * (0.55 / (0.7 + s)) * smoothstep(s, s * 0.55, d) * 0.7 + tint * 0.03 * exp(-d * d / (s * 9.0)); }
  return c;
}
void main() {
  vec2 p = (gl_FragCoord.xy / size - 0.5) * vec2(72.0, 72.0 * size.y / size.x);
  mat3 R = view();
  vec3 eye = R * vec3(0, 0, 210.0) + vec3(0, 0, 4.0), dir = normalize(R * vec3(p, 0.0) + vec3(0, 0, 4.0) - eye);
  vec4 g = texture(gTex, uvOf(p));
  vec3 c = backdrop(p);
  // The picture throws a soft shadow on the haze behind it, and its own light too.
  c *= 1.0 - 0.72 * texture(gTex, uvOf(p + vec2(-3.0, 4.5))).r;
  c += tint * (g.b * 0.75 + g.g * 0.20) + vec3(1.0, 0.12, 0.06) * g.a * 0.12;
  float t0 = (15.0 - eye.z) / dir.z, t1 = (-0.5 - eye.z) / dir.z, t = t0, last = t0; bool hit = false;
  for (int i = 0; i < 190; i++) { t = mix(t0, t1, float(i) / 189.0); vec3 q = eye + dir * t; float h = H(q.xy); if (h > 0.0 && q.z < h) { hit = true; break; } last = t; }
  if (hit) {
    for (int i = 0; i < 7; i++) { float m = 0.5 * (t + last); vec3 q = eye + dir * m; if (q.z < H(q.xy)) t = m; else last = m; }
    vec3 q = eye + dir * t; float hc = max(H(q.xy), 0.0), wall = smoothstep(0.35, 1.0, hc - q.z), e = mix(0.17, 0.75, wall);
    vec2 slope = vec2(max(H(q.xy + vec2(e, 0)), 0.0) - max(H(q.xy - vec2(e, 0)), 0.0), max(H(q.xy + vec2(0, e)), 0.0) - max(H(q.xy - vec2(0, e)), 0.0)) / (2.0 * e);
    vec3 n = normalize(vec3(-slope, 1.0)), v = -dir;
    vec4 m = texture(mTex, uvOf(q.xy - normalize(slope + 1e-5) * 0.0)); int k = int(m.r * 255.0 / 25.0 + 0.5); float d = m.g * 16.0, id = m.b;
    float grain = noise(q.xy * vec2(1.3, 9.0) + id * 40.0), grime = fbm(q.xy * 0.42 + id * 20.0 + 3.0), fine = noise(q.xy * 7.0);
    vec3 base = vec3(0.5), glowing = vec3(0); float metal = 0.0, rough = 0.4, clear = 0.0;
    float worn = smoothstep(1.0, 0.2, d + (fine - 0.5) * 1.1), seam = smoothstep(0.30, 0.12, abs(d - 2.35));
    if (k == 1) { base = mix(vec3(0.36, 0.44, 0.49), vec3(0.56, 0.64, 0.68), grain) * (0.62 + 0.6 * grime); base = mix(base, vec3(0.86, 0.88, 0.86), worn * 0.75); base *= 1.0 - 0.65 * seam; metal = 0.82; rough = 0.30 + 0.24 * grime; }
    else if (k == 2) { base = mix(vec3(0.60, 0.53, 0.38), vec3(0.84, 0.77, 0.60), grime + 0.15); base = mix(base, vec3(0.55, 0.60, 0.62), worn * 0.8); base *= 1.0 - 0.6 * seam; metal = 0.25 + 0.5 * worn; rough = 0.42; clear = 0.25; }
    else if (k == 3) { base = mix(vec3(0.86, 0.52, 0.14), vec3(1.0, 0.78, 0.34), grime + 0.2); glowing = base * 0.10; metal = 0.62; clear = 0.5; rough = 0.24 + 0.14 * grain; }
    else if (k == 4) { base = vec3(0.012, 0.02, 0.026); rough = 0.16; clear = 0.7; }
    else if (k == 6) { base = mix(vec3(0.86, 0.80, 0.68), vec3(1.0, 0.96, 0.86), grime); rough = 0.22; metal = 0.12; clear = 0.8; glowing = pale * 0.10 * smoothstep(0.0, 2.5, d); }
    else if (k == 7) { base = vec3(0.3, 0.02, 0.01); glowing = mix(vec3(1.5, 0.10, 0.04), vec3(2.2, 1.0, 0.5), smoothstep(0.35, 1.1, d)); }
    else if (k == 8) { base = pale; glowing = mix(tint, pale, 0.75) * 1.5; }
    else {
      int fam = int(m.a * 255.0 / 25.0 + 0.5); vec3 ft = tints[fam], fd = deeps[fam], fp = pales[fam];
      float w = fbm(q.xy * 0.20 + vec2(0.0, -q.z * 0.1) + seed), body = clamp(d / 5.5, 0.0, 1.0);
      if (fam == 0) { float f = clamp(body * 1.05 + (w - 0.5) * 0.9 - (q.y + 6.0) * 0.004, 0.0, 1.0); base = vec3(0.5, 0.08, 0.02); glowing = mix(mix(vec3(0.72, 0.05, 0.01), vec3(1.35, 0.33, 0.03), smoothstep(0.0, 0.38, f)), vec3(1.75, 1.12, 0.32), smoothstep(0.34, 0.95, f)); rough = 0.5; clear = 0.15; }
      else if (fam == 1 || fam == 5) { float inner = fbm(q.xy * 0.33 + n.xy * 3.2 + seed), vein = smoothstep(0.05, 0.0, abs(inner - 0.5)); base = mix(fd * 1.5, ft * 0.75, 0.25 + 0.6 * inner); glowing = ft * (0.10 + 0.30 * inner * inner) + fp * (vein * 0.22 + 0.38 * smoothstep(0.9, 0.15, d)); rough = 0.08; clear = 1.0; metal = 0.12; }
      else if (fam == 2) { base = vec3(0.6, 0.42, 0.05); glowing = mix(vec3(1.0, 0.50, 0.03), vec3(1.7, 1.45, 0.62), smoothstep(0.05, 0.55, body + (w - 0.5) * 0.35)); clear = 0.35; }
      else if (fam == 3) { float cell = fbm(q.xy * 0.30 + seed), crack = smoothstep(0.055, 0.0, abs(cell - 0.5)), hot = smoothstep(0.55, 1.0, body); base = mix(vec3(0.50, 0.03, 0.035), vec3(0.88, 0.12, 0.10), 0.35 + 0.65 * grime); glowing = vec3(0.42, 0.02, 0.02) + vec3(1.5, 0.36, 0.10) * (crack * 0.75 + hot * 0.45); rough = 0.24; clear = 0.8; }
      else { base = mix(ft * 0.55, ft * 0.95, 0.25 + 0.65 * grime) * ft; base = mix(base, vec3(0.72, 0.78, 0.76), worn * 0.7); base *= 1.0 - 0.55 * seam; glowing = ft * 0.13; rough = 0.26; metal = 0.18 + 0.6 * worn; clear = 0.9; }
    }
    // Side walls show the thickness, darker towards the back.
    base = mix(base, base * 0.42, wall); glowing *= mix(1.0, 0.42, wall);
    float near = 0.0, open = 0.0;
    for (int i = 0; i < 12; i++) { float a = float(i) * 2.399 + id * 6.0, s = 0.6 + 0.62 * float(i); float o = H(q.xy + vec2(cos(a), sin(a)) * s); near += clamp((o - q.z) / (s + 0.4), 0.0, 1.2); }
    float ao = clamp(1.0 - near * 0.115, 0.18, 1.0);
    vec3 L = normalize(vec3(-0.52, 0.72, 0.62)); float lit = 1.0;
    for (int i = 1; i < 30; i++) { vec3 s = q + n * 0.1 + L * float(i) * 0.55; lit = min(lit, 1.0 - clamp((H(s.xy) - s.z) * 0.75, 0.0, 0.88)); }
    float nl = max(dot(n, L), 0.0), a = rough * rough, fr = pow(1.0 - max(dot(n, v), 0.0), 5.0);
    vec3 f0 = mix(vec3(0.045), base, metal), F = f0 + (1.0 - f0) * fr;
    vec3 key = vec3(3.0, 2.75, 2.35) * lit, rimDir = normalize(vec3(0.86, 0.10, 0.22)), topDir = normalize(vec3(0.15, 0.95, 0.15));
    vec3 s = base * (1.0 - metal) * (nl * key * 0.34 + vec3(0.09, 0.12, 0.14) * ao);
    s += F * ggx(n, v, L, a) * nl * key * 1.25;
    s += tint * (base * 0.35 + F * 0.8) * max(dot(n, rimDir), 0.0) * 1.35 + vec3(0.5, 0.65, 0.75) * F * max(dot(n, topDir), 0.0) * 0.35;
    s += env(reflect(-v, normalize(n + (vec3(grain, fine, 0.5) - 0.5) * rough * 0.12))) * F * mix(1.15, 0.55, rough) * ao * (0.4 + 0.6 * lit);
    s += clear * (0.05 + 0.95 * fr) * env(reflect(-v, n)) * ao + clear * ggx(n, v, L, 0.018) * nl * lit * 0.10;
    vec4 around = texture(gTex, uvOf(q.xy));
    if (k != 5 && k != 8) s += tint * (around.g * 1.1 + around.b * 0.6) * (base * 0.9 + 0.05) * ao;
    s += vec3(1.0, 0.12, 0.05) * around.a * 0.5 * (base + 0.03);
    s += glowing * mix(0.72, 1.0, ao);
    c = s;
  }
  // Light spills over the lens.
  c += tint * (g.g * 0.09 + g.b * 0.12) + vec3(1.0, 0.1, 0.05) * g.a * 0.05;
  c *= 1.0 - 0.42 * smoothstep(30.0, 66.0, length(p * vec2(1.0, 0.78)));
  c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14);
  c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
  outColor = vec4(c + (hash(gl_FragCoord.xy + seed) - 0.5) * 0.012, 1.0);
}`;

const LOOK = {
  fire: [[1, 0.30, 0.07], [0.20, 0.035, 0.012], [1, 0.82, 0.5]], ice: [[0.30, 0.78, 1], [0.015, 0.09, 0.16], [0.85, 0.97, 1]], shock: [[1, 0.76, 0.12], [0.13, 0.095, 0.015], [1, 0.95, 0.7]],
  blast: [[1, 0.15, 0.16], [0.18, 0.02, 0.028], [1, 0.80, 0.62]], swarm: [[0.26, 0.92, 0.24], [0.02, 0.10, 0.035], [0.88, 1, 0.78]], force: [[0.60, 0.33, 1], [0.065, 0.03, 0.17], [0.92, 0.85, 1]],
  city: [[0.13, 0.80, 0.57], [0.01, 0.10, 0.085], [0.82, 1, 0.93]], none: [[1, 0.62, 0.22], [0.10, 0.065, 0.025], [1, 0.90, 0.68]],
};
const FAMS = Object.keys(LOOK), OVER = 2.5;
const view = document.createElement('canvas'), gl = view.getContext('webgl2', { preserveDrawingBuffer: true });
gl.getExtension('EXT_color_buffer_float'); gl.getExtension('OES_texture_float_linear');
const program = gl.createProgram();
for (const [type, src] of [[gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.0-1.0,0,1);}'], [gl.FRAGMENT_SHADER, FRAG]]) {
  const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  gl.attachShader(program, s);
}
gl.linkProgram(program); gl.useProgram(program);
function texture(unit, name, inner, format, type, data, filter) {
  gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, inner, N, N, 0, format, type, data);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.uniform1i(gl.getUniformLocation(program, name), unit);
}
// Pictures grow down, light grows up.
const flip = (a, C, width) => { const b = new C(a.length), row = N * width; for (let y = 0; y < N; y++) b.set(a.subarray(y * row, (y + 1) * row), (N - 1 - y) * row); return b; };

window.renderCard = async ({ svg, family, seed, width, height, quality }) => {
  const r = await relief(svg, family ?? 'none'), mats = new Uint8Array(N * N * 4), lights = new Uint8Array(N * N * 4);
  for (let i = 0; i < N * N; i++) {
    mats.set([r.mat[i] * 25, Math.min(255, r.dist[i] * 16), r.seed[i], r.own[i] * 25], i * 4);
    lights.set([r.shade[i] * 255, Math.min(255, r.near[i] * 255), Math.min(255, r.far[i] * 255), Math.min(255, r.red[i] * 400)], i * 4);
  }
  view.width = width * OVER; view.height = height * OVER; gl.viewport(0, 0, view.width, view.height);
  texture(0, 'hTex', gl.R32F, gl.RED, gl.FLOAT, flip(r.H, Float32Array, 1), gl.LINEAR);
  texture(1, 'mTex', gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, flip(mats, Uint8Array, 4), gl.NEAREST);
  texture(2, 'gTex', gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, flip(lights, Uint8Array, 4), gl.LINEAR);
  const u = (n) => gl.getUniformLocation(program, n), colours = (k) => FAMS.flatMap((f) => LOOK[f][k]);
  gl.uniform2f(u('size'), view.width, view.height); gl.uniform3fv(u('tints'), colours(0)); gl.uniform3fv(u('deeps'), colours(1)); gl.uniform3fv(u('pales'), colours(2));
  gl.uniform1i(u('home'), FAMS.indexOf(family ?? 'none')); gl.uniform1f(u('seed'), seed);
  gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
  const out = Object.assign(document.createElement('canvas'), { width, height }), o = out.getContext('2d');
  o.imageSmoothingQuality = 'high'; o.drawImage(view, 0, 0, width, height);
  return out.toDataURL('image/webp', quality).split(',')[1];
};
