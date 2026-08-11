export interface EventOddEV {
    provider: string;
    fixture_id: string;
    event_name: string;
    start_time: string; // datetime
    market_kind: string;
    interval_kind: string;
    result_kind: string;
    selection_kind: string;
    outcome_id: string;
    player?: string | null;
    price_other: number;
    true_prob_1xbet: number;
    ev: number;
}
export default interface ValueBetsResponse {
    odds_list: EventOddEV[];
}