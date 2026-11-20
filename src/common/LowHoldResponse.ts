export interface LowHoldBetLeg {
    price: number;
    bet_provider: string;
    selection_kind: string;

    stake_percent: number;
    selection_config: string;
    alt_providers: string[];      // default: []
    updated_at: string;           // ISO datetime
    bet_slip?: string | null;
    liq?: number | null;
    line?: number | null;
}

export interface LowHoldBet {
    id: string;
    fixture_id: string;
    market_kind: string;
    interval_kind: string;
    result_kind: string;
    line: number;
    start_time: string;           // ISO datetime
    tournament_name: string;
    event_name: string;
    home_team_name: string;
    away_team_name: string;
    hold_percent: number;

    legs: LowHoldBetLeg[];        // default: []

    legs_num: number;             // computed_field: Pydantic включает его в сериализацию
}
export default interface LowHoldResponse{
    low_holds: LowHoldBet[];
}