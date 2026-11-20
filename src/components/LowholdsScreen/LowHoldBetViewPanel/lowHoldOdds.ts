/*
 * Структурные типы, совпадающие с вашим MarketGroup — импорт модели не нужен,
 * TypeScript примет MarketGroup как есть. liq/lim — опциональные: пока бэкенд
 * их не отдаёт, просто не показываются.
 */
export interface OddsProviderPrice {
    bet_provider: string;
    price: number;
    bet_slip?: string | null;
    liq?: number | null;
    lim?: number | null;
}

export interface OddsSelection {
    selection_kind: string;
    best: number;
    avg: number;
    prices: OddsProviderPrice[];
}

export interface OddsGroup {
    market_config: string;
    line: number;
    is_player_market?: boolean;
    player?: string | null;
    selections: OddsSelection[];
}

export const same = (a?: string | null, b?: string | null) =>
    (a ?? "").toLowerCase() === (b ?? "").toLowerCase();
