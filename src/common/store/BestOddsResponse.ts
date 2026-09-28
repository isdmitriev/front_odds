export interface BestODD {
    id: string; // uuid.UUID
    odd_config: string | null; // Optional[str]
    fixture_id: string;
    market_config: string;
    bet_provider: string;
    tournament_id: number;
    tournament_name: string;
    event_name: string;
    start_time: string; // datetime (ISO string)
    market_kind: string;
    interval_kind: string;
    result_kind: string;
    max_price: number;
    line: number;
    bet_slip?: string | null;

    selection_kind: string;

    outcome_id: string;
    all_providers: string[];
}

export default interface BestOddsResponse {
    odds_list: BestODD[];
}