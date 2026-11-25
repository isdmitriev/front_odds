import  {ArbitrageBet,ArbitrageBetLeg} from "../../common/ArbitrageResponse";

export type { ArbitrageBet, ArbitrageBetLeg };

/** profit_percent и stake_percent приходят уже в процентах (8 → 8.00%). */
export const formatPercent = (v: number) => `${v.toFixed(2)}%`;
export const formatUsd = (v: number) => `$${v.toFixed(2)}`;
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

/** Дата и время начала матча: «Wed, Nov 26, 7:30 PM». */
export function formatStart(value: string | Date): string {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return String(value);
    const day = d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
    const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    return `${day}, ${time}`;
}

/**
 * Deeplink плеча. Бэкенд может прислать ссылку под разными ключами и/или без протокола
 * ("www.book.com/..."), — нормализуем в абсолютный URL, иначе null.
 */
export function legDeepLink(leg: ArbitrageBetLeg, arb?: ArbitrageBet): string | null {
    const raw = leg as unknown as Record<string, unknown>;
    const value = [raw.link, raw.deep_link, raw.deeplink, raw.deepLink, raw.url, arb?.link].find(
        (v): v is string => typeof v === "string" && v.trim() !== ""
    );
    if (!value) return null;
    const link = value.trim();
    if (/^[a-z][a-z0-9+.-]*:/i.test(link)) return link; // http:, https:, app-схемы
    if (link.startsWith("//")) return `https:${link}`;
    return `https://${link.replace(/^\/+/, "")}`;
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
