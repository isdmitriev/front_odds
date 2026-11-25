import MarketGroup from "./MarketGroup";
export interface ArbitrageBetLeg {
    deep_link?: string | null;
    link?: string | null;
    sports_book: string;
    stake_percent: number;
    line: number | null;
    price: number;
    selection: string;
    selection_config: string;
    odds_probability?: number|null;
}

export interface ArbitrageBet {
    id: string;
    event_name: string;
    home_team: string;
    away_team: string;
    league: string;
    is_live: boolean;
    is_player_prop: boolean;
    event_id: string;
    market_kind: string;
    num_legs:number;
    interval_kind: string;
    result_kind: string;
    profit_percent: number;
    start_time: string;
    player?:string|null;
    link?: string | null;
    legs: ArbitrageBetLeg[];
}
export interface ArbitrageBetLinesResponse{
    arbitrage_bet:ArbitrageBet;
    odds_lines:MarketGroup[];
}

export default interface ArbitrageBetResponse {
    arbitrages: ArbitrageBet[];
}