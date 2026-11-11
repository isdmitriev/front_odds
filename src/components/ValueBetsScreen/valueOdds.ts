export interface EventOddEV {
    provider: string;
    fixture_id: string;
    event_name: string;
    league_name: string;
    home_team_name: string;
    away_team_name: string;
    start_time: string; // ISO 8601 datetime
    market_kind: string;
    interval_kind: string;
    result_kind: string;
    selection_kind: string;
    line: number;

    is_player_market: boolean;
    book_link?: string | null;

    player?: string | null;
    price_other: number;
    true_prob_1xbet: number;
    ev: number;
    lig?: number | null;
    sum?: number | null;
    outcome_id?: string | null;
    selection_config?: string | null;
}
export default interface ValueBetsResponse {
    odds_list: EventOddEV[];
}