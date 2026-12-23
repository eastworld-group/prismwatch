/** The shot only a hand can fire, and the things only it can stop. */
export const POWER = {
  /** Ticks from empty to full. */
  charge: 300,
  /** The ring closes once every `beat` ticks while the thumb holds. Letting go in the last `gold` of them is perfect. `late` forgives a slow thumb. */
  beat: 54, gold: 12, late: 3,
  perfect: { damage: 1.75, radius: 1.25, refund: 0.35 },
  /** Every machine a shot destroys gives back this share of the charge, up to `refundMax`. */
  refund: 0.04, refundMax: 0.4,
  /** Tangent of the angle in which a shot bends to a threat. */
  snap: 0.09,
  /** A stunned boss takes this much more. */
  stunned: 2,
  /** `seconds`: how many seconds of all weapons together one hit is worth. */
  ball: { seconds: 1.6, radius: 80, body: 15, speed: 24 },
  rocket: { seconds: 1.3, radius: 115, body: 16, speed: 20 },
  beam: { seconds: 1.6, radius: 24 },
  disc: { seconds: 1, radius: 40, speed: 17, turnAt: 46 },
  /** The robot's skill also lands somewhere. */
  drop: { seconds: 2.2, radius: 130 },
} as const;

export const THREATS = {
  radius: { bomb: 25, courier: 24, beacon: 27 },
  /** Units a tick. A bomb needs about 10 seconds to reach the city. */
  bombFall: 1.45, courierSpeed: 1.9, beaconTicks: 1500,
  /** Share of full city health one bomb takes. */
  bombHit: 0.045,
  /** Shot down, it goes off among the machines around it. */
  bombSeconds: 2.5, bombRadius: 112,
  courierCoins: 6, courierPick: 0.5,
  beaconShield: 0.65,
  /** Bombs on each wave of 15, and the waves the other two come on. The boss wave throws one every `bossEvery` ticks. */
  bombs: [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 2, 1, 0],
  couriers: [3, 6, 9, 13],
  beacons: { first: [8, 12], later: [4, 8, 11, 14] },
  bossEvery: 660,
} as const;
