export interface ArbitrageBetLeg {
    deep_link: string;
    sports_book: string;
    stake_percent: number;
    line: number | null;
    price: number;
    selection: string;
    odds_probability: number;
}

export interface ArbitrageBet {
    event_name: string;
    league: string;
    is_live: boolean;
    is_player_prop: boolean;
    event_id: string;
    market_type: string;
    profit_percent: number;
    start_time: string;
    legs: ArbitrageBetLeg[];
}

export default interface ArbitrageBetResponse {
    arbitrages: ArbitrageBet[];
}