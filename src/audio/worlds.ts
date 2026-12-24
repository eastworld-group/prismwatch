// Scale degrees are zero based. Negative degrees fall below the tonic.
// Bass and answer each carry their own rhythm (beat, degree).
type Line = readonly (readonly [number, number])[];
interface World {
  name: string; key: number; mode: number[]; lead: 'upright'|'reed'|'mute'|'wire'|'air'|'radio'|'glass'|'growl';
  bass: Line; answer: Line;
}
export const worlds: World[] = [
  { name: 'Slums', key: 0, mode: [0,2,3,5,7,8,10], lead: 'upright',
    bass: [[0,0],[2,-3]], answer: [[0,2],[1.66,1],[2,0]] },
  { name: 'Town', key: 3, mode: [0,2,3,5,7,9,10], lead: 'reed',
    bass: [[0,0],[1.66,2],[3,4]], answer: [[.66,4],[1,5],[2.66,2],[3,3]] },
  { name: 'High City', key: -2, mode: [0,2,4,5,7,9,10], lead: 'mute',
    bass: [[0,0],[1,2],[2,4],[3,5]], answer: [[0,6],[.66,5],[1,4],[2.66,2]] },
  { name: 'Above', key: 5, mode: [0,2,4,6,7,9,11], lead: 'wire',
    bass: [[0,0],[1.5,4],[2.75,7]], answer: [[0,0],[1,3],[1.5,4],[3,7]] },
  { name: 'Clouds', key: 1, mode: [0,2,3,5,7,9,11], lead: 'air',
    bass: [[0,0],[2.66,-2]], answer: [[.5,7],[2,5],[2.66,4]] },
  { name: 'Orbit', key: 7, mode: [0,2,4,6,7,9,10], lead: 'radio',
    bass: [[0,0],[3,7]], answer: [[0,1],[2.5,7]] },
  { name: 'Moon', key: -4, mode: [0,1,3,5,7,8,10], lead: 'glass',
    bass: [[0,0],[.66,4],[2.5,0]], answer: [[0,4],[1.5,1],[2,0],[3.5,-3]] },
  { name: 'Deep Space', key: 2, mode: [0,1,3,5,6,8,10], lead: 'radio',
    bass: [[.5,0],[2,4],[3.25,1]], answer: [[0,4],[1,0],[2.25,1],[3,6]] },
  { name: 'Planets', key: -1, mode: [0,1,4,5,7,8,10], lead: 'growl',
    bass: [[0,0],[.75,0],[1.5,4],[3,1]], answer: [[0,1],[.75,2],[1.5,4],[2.75,1]] },
  { name: 'Black Hole', key: -5, mode: [0,2,3,5,7,8,11], lead: 'mute',
    bass: [[0,0],[2.75,-1]], answer: [[0,7],[1.75,6],[3,0]] },
];

// Rusty's pickup to the fifth, then the sigh back down to the third.
export const theme: Line[] = [
  [[0,0],[1.66,4],[2,4]], [[0,5],[1,4],[1.66,2]],
  [[0,3],[1.66,5],[2,4],[3,3]], [[0,1],[2,-1]],
];

// Sixteen eight-bar phrases. Each takes a harmonic route, a lead entrance
// and a cadence length. Even the fastest boss takes over 3 minutes.
export const routes = [
  [0,-2,3,4,0,2,1,4], [0,2,3,1,-2,3,4,0],
  [0,-2,1,4,3,2,-2,4], [0,3,2,-2,1,4,0,0],
];
export const form = [
  [0,0,3], [1,2,2], [2,4,1], [3,1,0],
  [1,0,2], [3,3,1], [0,2,3], [2,1,0],
  [3,0,1], [2,2,3], [1,4,2], [0,1,0],
  [2,0,3], [0,3,2], [3,2,1], [1,1,0],
] as const;
