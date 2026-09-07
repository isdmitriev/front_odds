export interface BestPlayerODD {
    id: string; // UUID
    odd_config: string | null;
    fixture_id: string;
    market_config: string;
    player: string;
    bet_provider: string;
    tournament_id: number;
    tournament_name: string;
    event_name: string;
    start_time: string; // ISO datetime
    market_kind: string;
    interval_kind: string;
    result_kind: string;
    max_price: number;
    line: number;
    bet_slip: string | null;

    selection_kind: string;

    outcome_id: string;
}

export default interface BestPlayersOddsResponse {
    odds_list: BestPlayerODD[];
}