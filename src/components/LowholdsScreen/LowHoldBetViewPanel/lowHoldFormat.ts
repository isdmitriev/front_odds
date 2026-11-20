import type { LowHoldBet, LowHoldBetLeg } from "../../../common/LowHoldResponse";

export type { LowHoldBet, LowHoldBetLeg };

/* ------------------------------------------------------------------ */
/*  Настройки                                                          */
/* ------------------------------------------------------------------ */

/** Hold ниже этого значения (в %) — зелёный, выше или равно — жёлтый. */
export const HOLD_GREEN_MAX = 1;

/** Банк для сумм по плечам. */
export const BANK = 100;

/** Путь по клику на плечо → страница деталей (маршрут с :selection_config). TODO: поправьте префикс. */
export function getLegPath(leg: LowHoldBetLeg, _bet?: LowHoldBet): string {
    return `/low-hold-lines/${encodeURIComponent(leg.selection_config)}`;
}

/**
 * Свои иконки букмекеров: bet_provider → URL картинки (например, из /public/books/).
 * Если букмекера здесь нет — берётся favicon сайта из bet_slip.
 */
export const PROVIDER_ICONS: Record<string, string> = {
    // "1xbet": "/books/1xbet.png",
};

/* ------------------------------------------------------------------ */

/** hold_percent приходит в процентах (0.408 → 0.41%). */
export const formatHold = (v: number) => `${v.toFixed(2)}%`;
export const formatPrice = (v: number) => v.toFixed(2);

const trimNum = (n: number) => Number(n.toFixed(1)).toString();

/** Сумма на плечо: $100, $92.5 */
export const formatStake = (v: number) => `$${Number(v.toFixed(2))}`;

/** Ликвидность: $728, $5.1k */
export const formatLiq = (v: number) => (v >= 1000 ? `$${trimNum(v / 1000)}k` : `$${trimNum(v)}`);

export const stakeAmount = (leg: LowHoldBetLeg, bank = BANK) => (bank * leg.stake_percent) / 100;

/** Исход плеча: selection_kind + line (линия плеча, иначе линия ставки; 0/null — не показываем). */
export function legSelection(leg: LowHoldBetLeg, bet: LowHoldBet): string {
    const line = leg.line ?? bet.line;
    return line ? `${leg.selection_kind} ${line}` : leg.selection_kind;
}

/** Серая строка под рынком: interval_kind · result_kind (пустые пропускаются). */
export const betDetails = (bet: LowHoldBet) => [bet.interval_kind, bet.result_kind].filter(Boolean).join(" · ");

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

/** «2m ago», «3h ago» — для подсказки updated_at */
export function timeAgo(value: string, now = Date.now()): string {
    const t = new Date(value).getTime();
    if (Number.isNaN(t)) return "";
    const s = Math.max(0, Math.round((now - t) / 1000));
    if (s < 60) return `${s}s ago`;
    if (s < 3600) return `${Math.round(s / 60)}m ago`;
    if (s < 86400) return `${Math.round(s / 3600)}h ago`;
    return `${Math.round(s / 86400)}d ago`;
}

export const betProviders = (bet: LowHoldBet) => bet.legs.map((l) => l.bet_provider);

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
