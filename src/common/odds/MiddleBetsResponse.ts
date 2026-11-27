export interface MiddleBetLeg {
    bet_provider: string;
    selection_kind: 'over' | 'under';
    line: number;
    price: number;
    stake_fraction: number; // 0.43 = 43% общей суммы
    selection_config: string;
    bet_slip?: string | null;
}

export interface MiddleBet {
    id:string;
    fixture_id: string;
    event_name: string;
    tournament_name: string;
    start_time: string; // ISO 8601, datetime приходит строкой в JSON
    market_kind: string;
    interval_kind: string;
    home_team:string;
    away_team?:string|null;
    result_kind: string;
    is_player_market: boolean;
    player?: string | null;
    table_name?: string|null;

    legs: MiddleBetLeg[]; // [0] — over, [1] — under

    is_arb: boolean;
    middle_width: number;
    implied_sum: number;
    roi_one_wins: number;
    roi_both_win: number;
    p_middle?: number | null;
    ev?: number | null;
}
export default interface MiddleBetResponse{
    middle_bets: MiddleBet[];
}
