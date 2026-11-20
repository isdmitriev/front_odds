import type { LowHoldBet, LowHoldBetLeg } from "../../../common/LowHoldResponse";

export type { LowHoldBet, LowHoldBetLeg };

/** Банк по умолчанию для полного калькулятора. */
export const BANK = 100;

/** "1,714" и "1.714" → 1.714; пусто или мусор → NaN */
export const num = (s: string) => {
    const n = parseFloat(s.trim().replace(",", "."));
    return Number.isFinite(n) ? n : NaN;
};

/** Округление до центов без лишних нулей: 100 → "100", 71.4167 → "71.42" */
export const fix2 = (n: number) => String(Math.round(n * 100) / 100);

export const validOdds = (o: number) => o > 1;
export const validStake = (s: number) => s > 0;

/** Разбить сумму так, чтобы выплата по любому исходу была одинаковой. */
export function balance(odds: number[], total: number): number[] {
    const inv = odds.map((o) => 1 / o);
    const sum = inv.reduce((a, b) => a + b, 0);
    return inv.map((x) => (total * x) / sum);
}

/** Hold рынка в %: (Σ 1/кф − 1) × 100. Меньше нуля — это вилка. */
export const holdPercent = (odds: number[]) => (odds.reduce((s, o) => s + 1 / o, 0) - 1) * 100;

export const usd = (v: number) => `${v < 0 ? "-" : ""}$${Math.abs(v).toFixed(2)}`;
export const pct = (v: number) => `${v < 0 ? "-" : ""}${Math.abs(v).toFixed(2)}%`;

/** Исход плеча: selection_kind + линия (плеча, иначе ставки; 0/null — не показываем). */
export function legSelection(leg: LowHoldBetLeg, bet: LowHoldBet): string {
    const line = leg.line ?? bet.line;
    return line ? `${leg.selection_kind} ${line}` : leg.selection_kind;
}
