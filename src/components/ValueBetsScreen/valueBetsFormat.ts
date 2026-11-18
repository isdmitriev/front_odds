import type ValueBetsResponse from "./valueOdds";

/** Тип одной ставки берём прямо из вашего ответа — модель не дублируем. */
export type EventOddEV = ValueBetsResponse["odds_list"][number];

/* ------------------------------------------------------------------ */
/*  Настройки                                                         */
/* ------------------------------------------------------------------ */

/** ev приходит долей (0.3555 → 35.55%)? Если бэкенд отдаёт уже проценты (35.55) — false. */
export const EV_IS_FRACTION = false;
/** true_prob_1xbet приходит долей (0.48 → 48%)? Если уже проценты (48) — false. */
export const PROB_IS_FRACTION = true;

/** Путь для ссылки на event_name. TODO: пропишите реальный путь selection_config. */
export function getEventPath(bet: EventOddEV): string {
    return `/value-bet-lines/${bet.fixture_id}/${bet.selection_config??""}`;
}

/** market_kind, у которых линию не показываем. Пусто — линия показывается всегда, когда она не null. */
export const NO_LINE_MARKETS = new Set<string>([]);

/* ------------------------------------------------------------------ */

const evPercent = (v: number) => (EV_IS_FRACTION ? v * 100 : v);

export const formatEv = (ev: number) => `${evPercent(ev).toFixed(2)}%`;
export const probPercent = (p: number) => (PROB_IS_FRACTION ? p * 100 : p);
export const formatProb = (p: number) => `${Math.round(probPercent(p))}%`;
export const formatOdds = (price: number) => price.toFixed(2);

export function hasLine(bet: EventOddEV): boolean {
    const line = bet.line as number | null | undefined;
    // null / 0 → линии нет (бэкенд шлёт 0, когда линии у исхода нет)
    if (line === null || line === undefined || Number.isNaN(line) || line === 0) return false;
    return !NO_LINE_MARKETS.has(bet.market_kind);
}

/** Склеивает непустые значения через « · ». */
const join = (...parts: Array<string | number | null | undefined>) =>
    parts.filter((p) => p !== null && p !== undefined && p !== "").join(" · ");

export interface SelectionView {
    /** Жирная строка в колонке рынка. */
    market: string;
    /** Серая строка под ней: interval_kind · result_kind. */
    details: string;
    /** Игрок (если есть) — над исходом в плашке ставки. */
    player: string;
    /** Исход в плашке ставки: selection_kind + line (если линия есть). */
    pick: string;
}

/** Все параметры исхода — ровно как пришли с бэкенда. */
export function formatSelection(bet: EventOddEV): SelectionView {
    return {
        market: bet.market_kind ?? "",
        details: join(bet.interval_kind, bet.result_kind),
        player: bet.player ?? "",
        pick: [bet.selection_kind, hasLine(bet) ? bet.line : null]
            .filter((p) => p !== null && p !== undefined && p !== "")
            .join(" "),
    };
}

/** Название рынка для фильтра — как пришло. */
export const marketName = (bet: EventOddEV) => bet.market_kind ?? "";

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

const trimNum = (n: number) => Number(n.toFixed(1)).toString();

export function formatMoney(v: number): string {
    return v >= 1000 ? `$${trimNum(v / 1000)}k` : `$${trimNum(v)}`;
}

/* ---------- Букмекер ---------- */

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

/**
 * Свои иконки букмекеров: provider → URL картинки (например, из /public/books/).
 * Если провайдера здесь нет — берётся favicon сайта из book_link.
 */
export const PROVIDER_ICONS: Record<string, string> = {
    // "1xbet": "/books/1xbet.png",
};

/** URL иконки букмекера или null, если взять негде. */
export function providerIconUrl(bet: EventOddEV): string | null {
    const custom = PROVIDER_ICONS[bet.provider];
    if (custom) return custom;
    if (!bet.book_link) return null;
    try {
        const host = new URL(bet.book_link).hostname;
        return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
    } catch {
        return null;
    }
}

export function betKey(bet: EventOddEV): string {
    return [
        bet.fixture_id,
        bet.provider,
        bet.outcome_id ??
            `${bet.market_kind}|${bet.interval_kind}|${bet.result_kind}|${bet.selection_kind}|${bet.line}|${bet.player ?? ""}`,
    ].join("|");
}
