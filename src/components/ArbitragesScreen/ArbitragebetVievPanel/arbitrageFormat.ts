import {ArbitrageBet,ArbitrageBetLeg} from "../../../common/ArbitrageResponse";

export type { ArbitrageBet, ArbitrageBetLeg };

/** profit_percent и stake_percent приходят уже в процентах (8 → 8.00%). */
export const formatPercent = (v: number) => `${v.toFixed(2)}%`;
export const formatUsd = (v: number) => `${v < 0 ? "-" : ""}$${Math.abs(v).toFixed(2)}`;
export const formatPrice = (v: number) => v.toFixed(2);

/** Сумма на плечо от банка. */
export const stakeAmount = (bank: number, leg: ArbitrageBetLeg) => (bank * leg.stake_percent) / 100;

/** Прибыль от банка. */
export const profitAmount = (bank: number, arb: ArbitrageBet) => (bank * arb.profit_percent) / 100;

/** Исход плеча: selection + line, если линия есть. Всё как приходит. */
export function legSelection(leg: ArbitrageBetLeg): string {
    return leg.line === null || leg.line === undefined ? leg.selection : `${leg.selection} ${leg.line}`;
}

/** Серая строка под рынком: player · interval_kind · result_kind (пустые пропускаются). */
export function arbDetails(arb: ArbitrageBet): string {
    return [arb.player, arb.interval_kind, arb.result_kind].filter(Boolean).join(" · ");
}

export const arbBooks = (arb: ArbitrageBet) => arb.legs.map((l) => l.sports_book);

export function formatStart(value: string | Date, now = new Date()): string {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    const startOfDay = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
    const diffDays = Math.round((startOfDay(d) - startOfDay(now)) / 86_400_000);
    const day =
        diffDays === 0
            ? "Today"
            : diffDays === 1
                ? "Tmrw"
                : diffDays === -1
                    ? "Yesterday"
                    : d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    return `${day}, ${time}`;
}

/* ---------- Букмекер ---------- */

/**
 * Свои иконки букмекеров: sports_book → URL картинки (например, из /public/books/).
 * Если букмекера здесь нет — берётся favicon сайта из deep_link.
 */
export const PROVIDER_ICONS: Record<string, string> = {
    // "1xbet": "/books/1xbet.png",
};

export function providerInitials(provider: string): string {
    const parts = provider.replace(/[^a-zA-Z0-9 ]/g, " ").trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
}

/** Стабильный цвет запасного бейджа по названию. */
export function providerColor(provider: string): string {
    let h = 0;
    for (let i = 0; i < provider.length; i++) h = (h * 31 + provider.charCodeAt(i)) % 360;
    return `hsl(${h}, 62%, 42%)`;
}

export function arbKey(arb: ArbitrageBet): string {
    return [
        arb.event_id,
        arb.market_kind,
        arb.interval_kind,
        arb.result_kind,
        arb.player ?? "",
        ...arb.legs.map((l) => `${l.sports_book}:${l.selection}:${l.line}`),
    ].join("|");
}
