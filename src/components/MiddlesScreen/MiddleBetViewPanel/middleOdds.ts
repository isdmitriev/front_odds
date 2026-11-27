import type { MiddleBetLeg } from "./middleFormat";

/*
 * Структурные типы, совпадающие с вашим MarketGroup — импорт модели не нужен,
 * TypeScript примет MarketGroup как есть.
 */
export interface OddsProviderPrice {
    bet_provider: string;
    price: number;
    bet_slip?: string | null;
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

/** Колонка для плеча: группа с той же линией → исход с тем же selection_kind. */
export function pickColumn(groups: OddsGroup[] | null | undefined, leg: MiddleBetLeg): OddsSelection | null {
    const all = groups ?? [];
    const byLine = all.filter((g) => g.line === leg.line);
    for (const g of byLine.length ? byLine : all) {
        const s = g.selections.find((x) => same(x.selection_kind, leg.selection_kind));
        if (s) return s;
    }
    return null;
}
