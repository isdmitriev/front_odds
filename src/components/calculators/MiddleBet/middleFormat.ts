import {MiddleBet,MiddleBetLeg} from "../../../common/odds/MiddleBetsResponse";

export type { MiddleBet, MiddleBetLeg };

/* ------------------------------------------------------------------ */
/*  Настройки                                                          */
/* ------------------------------------------------------------------ */

/** Банк по умолчанию — на всю вилку. */
export const DEFAULT_BANK = 100;

/** Путь по клику на исход плеча → панель деталей по id миддла. TODO: поправьте префикс под свой роут. */
export function getMiddleLegPath(_leg: MiddleBetLeg, bet: MiddleBet): string {
    return `/middle-lines/${encodeURIComponent(bet.id)}`;
}

/**
 * Свои иконки букмекеров: bet_provider → URL картинки (например, из /public/books/).
 * Если букмекера здесь нет — берётся favicon сайта из bet_slip.
 */
export const PROVIDER_ICONS: Record<string, string> = {
    // "1xbet": "/books/1xbet.png",
};

/* ------------------------------------------------------------------ */

/** ev, p_middle, roi_* приходят долями (0.1254 → 12.54%). */
export const formatPct = (fraction: number, digits = 2) => `${(fraction * 100).toFixed(digits)}%`;

/** $22, -$3, $120 — без копеек, как на макете */
export const formatUsd0 = (v: number) => `${v < 0 ? "-" : ""}$${Math.round(Math.abs(v))}`;

/** $100, $60, $42.86 */
export const formatStake = (v: number) => `$${Number(v.toFixed(2))}`;

export const formatPrice = (v: number) => v.toFixed(2);

export const stakeAmount = (leg: MiddleBetLeg, bank: number) => bank * leg.stake_fraction;

const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/** "Over 159", "Under 159.5" */
export const legSelection = (leg: MiddleBetLeg) => `${cap(leg.selection_kind)} ${leg.line}`;

/** Серая строка под рынком: player · interval_kind · result_kind (пустые пропускаются). */
export const betDetails = (bet: MiddleBet) =>
    [bet.player, bet.interval_kind, bet.result_kind].filter(Boolean).join(" · ");

/** "0.5 Points" */
export const formatWidth = (w: number) => `${Number(w.toFixed(2))} ${w === 1 ? "Point" : "Points"}`;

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

export const betProviders = (bet: MiddleBet) => bet.legs.map((l) => l.bet_provider);

/* ---------- Букмекер ---------- */

export function providerInitials(provider: string): string {
    const parts = provider.replace(/[^a-zA-Z0-9 ]/g, " ").trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function providerColor(provider: string): string {
    let h = 0;
    for (let i = 0; i < provider.length; i++) h = (h * 31 + provider.charCodeAt(i)) % 360;
    return `hsl(${h}, 62%, 42%)`;
}

export function providerIconUrl(name: string, link?: string | null): string | null {
    const custom = PROVIDER_ICONS[name];
    if (custom) return custom;
    if (!link) return null;
    try {
        const host = new URL(link).hostname;
        return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
    } catch {
        return null;
    }
}
