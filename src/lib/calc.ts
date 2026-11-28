// Position-size math for XAUUSD and USD-quoted FX pairs.
// Pure functions so they can be unit-tested without React Native.

export type Instrument = {
  id: string;
  label: string;
  /** Price change of one "pip" as traders on this instrument count it. */
  pipSize: number;
  /** Units of the base asset in one standard lot. */
  contractSize: number;
};

export const INSTRUMENTS: Instrument[] = [
  // Gold: 1 lot = 100 oz, Vietnamese traders usually count 1 pip = 0.1 USD.
  { id: 'XAUUSD', label: 'XAUUSD (Vàng)', pipSize: 0.1, contractSize: 100 },
  { id: 'EURUSD', label: 'EURUSD', pipSize: 0.0001, contractSize: 100_000 },
  { id: 'GBPUSD', label: 'GBPUSD', pipSize: 0.0001, contractSize: 100_000 },
  { id: 'AUDUSD', label: 'AUDUSD', pipSize: 0.0001, contractSize: 100_000 },
];

/** USD value of one pip for 1.00 lot (quote currency is USD). */
export function pipValuePerLot(inst: Instrument): number {
  return round(inst.pipSize * inst.contractSize, 6);
}

export type LotInput = {
  balance: number;
  riskPercent: number;
  stopPips: number;
  inst: Instrument;
  lotStep?: number;
};

export type LotResult = {
  riskUsd: number;
  lots: number;
  /** Risk actually taken after rounding the lot down to the broker step. */
  actualRiskUsd: number;
};

export function lotSize({ balance, riskPercent, stopPips, inst, lotStep = 0.01 }: LotInput): LotResult | null {
  if (!(balance > 0) || !(riskPercent > 0) || !(stopPips > 0)) return null;
  const riskUsd = (balance * riskPercent) / 100;
  const raw = riskUsd / (stopPips * pipValuePerLot(inst));
  // Always round DOWN so the trader never risks more than planned.
  const lots = Math.floor(raw / lotStep + 1e-9) * lotStep;
  const fixed = round(lots, 2);
  return { riskUsd: round(riskUsd, 2), lots: fixed, actualRiskUsd: round(fixed * stopPips * pipValuePerLot(inst), 2) };
}

/** Distance in pips between two prices. */
export function pipsBetween(a: number, b: number, inst: Instrument): number {
  return round(Math.abs(a - b) / inst.pipSize, 1);
}

export type RRInput = { entry: number; stop: number; target: number };
export type RRResult = { side: 'Mua' | 'Bán'; risk: number; reward: number; ratio: number; breakEvenWinRate: number };

export function riskReward({ entry, stop, target }: RRInput): RRResult | null {
  if (![entry, stop, target].every((n) => Number.isFinite(n) && n > 0)) return null;
  const long = stop < entry;
  // Stop and target must sit on opposite sides of the entry.
  if (long ? target <= entry : target >= entry || stop <= entry) return null;
  const risk = Math.abs(entry - stop);
  const reward = Math.abs(target - entry);
  const ratio = reward / risk;
  return {
    side: long ? 'Mua' : 'Bán',
    risk: round(risk, 5),
    reward: round(reward, 5),
    ratio: round(ratio, 2),
    breakEvenWinRate: round(100 / (1 + ratio), 1),
  };
}

/** Parse numbers typed with either "," or "." as decimal separator. */
export function parseNum(s: string): number {
  const t = s.trim().replace(/\s/g, '');
  if (!t) return NaN;
  // "1.234,5" -> 1234.5 ; "1,5" -> 1.5 ; "1234.5" -> 1234.5
  const norm = t.includes(',') && t.includes('.') ? t.replace(/\./g, '').replace(',', '.') : t.replace(',', '.');
  return Number(norm);
}

function round(n: number, d: number): number {
  const f = 10 ** d;
  return Math.round(n * f) / f;
}
