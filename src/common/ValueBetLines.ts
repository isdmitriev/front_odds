import {EventOddEV} from "../components/ValueBetsScreen/valueOdds";

export interface ProviderPrice {
    bet_provider: string;
    price: number;
    bet_slip?: string | null;
}

export interface SelectionColumn {
    selection_kind: string;
    best: number;
    avg: number;
    prices: ProviderPrice[];
}

export interface MarketGroup {
    market_config: string;
    line: number;
    is_player_market: boolean;
    player?: string | null;
    selections: SelectionColumn[];
}

export interface EventEVAnalys {
    provider: string;
    ev_value: number;
    ev_price: number;
    deep_link?: string | null;
}

export interface SelectionEVResponse {
    best?: EventOddEV | null;
    stats: EventEVAnalys[];
}

export default interface ValueBetOddsLinesResponse {
    odds_lines: MarketGroup[];
    stats_ev: SelectionEVResponse;
}
