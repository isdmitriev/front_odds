export interface EventODD {
    id: string; // uuid.UUID
    fixture_id: string;
    bet_provider: string;
    tournament_id: number;
    tournament_name: string;
    event_name: string;
    start_time: string; // datetime
    market_kind: string;
    interval_kind: string;
    result_kind: string;
    price: number;
    line: number;
    outcome_id:string;
    bet_slip?: string | null;
    is_upcoming:boolean;
    selection_kind: string;
    is_player_market: boolean;
    player?: string | null;
}

export default interface OddsList {
    all_odds: EventODD[];
}
