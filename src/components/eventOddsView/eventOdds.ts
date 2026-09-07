export interface PriceCell {
    bookmaker: string;
    price: number;
    price_american?: string | null;
    betslip?: string | null;
    limit?: number | null;
    changed_at: string; // datetime
    is_best: boolean; // default: false
}

/** Строка таблицы: Home / Over 22.5 / игрок. */
export interface OutcomeRow {
    outcome_id: string;
    outcome_name: string;
    player_name?: string | null;
    parametr?: number | null;
    main_line: boolean; // default: false
    best_price: number;
    avg_price: number;
    prices: PriceCell[];
}

/** Блок таблицы: Moneyline FULLTIME · OUTCOME. */
export  interface MarketBlock {
    market_id: string;
    market_name: string;
    period?: string | null; // FULLTIME / RESULT
    subject?: string | null; // OUTCOME / FOURS / RUN OUTS
    is_player_market: boolean; // default: false
    rows: OutcomeRow[];
}

export default interface BetEventOdds {
    fixture_id: string;
    event_name: string; // "Trinbago ... - Antigua ..."
    tournament_id: number;
    tournament_name: string;
    category_name?: string | null;
    sport_name?: string | null;
    start_time: string; // datetime
    updated_at?: string | null; // datetime
    markets: MarketBlock[];
}