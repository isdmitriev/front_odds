export interface SignalBet {
    fixture_id: string;
    tournament_name: string;
    tournament_id: string;
    event_name: string;
    market_kind: string;
    selection_kind: string;
    start_time: string; // ISO 8601 datetime
    selection_config: string;
    market_consensus_pct: number;
    interval_kind: string;
    price: number;
    result_kind: string;
    is_player_market: boolean;
    line: number;
    n_books: number;
    edge_pct: number;
    fair_pct: number;
    player?: string | null;
}

export interface CricketEventSignals {
    fixture_id: string;
    event_name: string;
    tournament_name: string;

    start_time: string; // ISO 8601 datetime
    best_signal: SignalBet;
    players_signals: SignalBet[];
    common_market_signals: SignalBet[];
    all_signals: SignalBet[];
    msi_model_rating?: number | null;
    tournament_id?: string | null;
    to_toss?:number | null;
}

export interface CricketTournamentsSignals {
    tournament_name: string;
    tournament_id?: string | null;
    bet_signals_amount?: number | null;

    bet_signals: CricketEventSignals[];
}

export default interface CricketEventSignalsResponse{
    all_tournaments:CricketTournamentsSignals[];
}