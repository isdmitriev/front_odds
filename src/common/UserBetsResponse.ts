export interface UserBets {
    user_id: string; // uuid.UUID
    bet_id: string; // uuid.UUID, по умолчанию генерируется (default_factory) — в TS обычно делают это отдельно
    date: string; // datetime.datetime, ISO-строка
    status: string;
    bet_type: string;
    price: number;
    bet_sum: number;
    outcome_id: string;
    event: string;
    bet_provider: string;
    event_start_date: string; // datetime.datetime
    fixture_id: string;
    selection_kind: string;
    tournament_name: string;
    bet_config: string;
    line: number;
    is_value_bet: boolean;
    ev?: number | null; // Optional[float] = None

    player?: string | null; // Optional[str] = None
}

export default interface UserBetsResponse {
    all_user_bets: UserBets[];
}