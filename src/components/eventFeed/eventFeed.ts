export interface MoneyLine {
    bet_provider: string;
    home?: number | null;
    away?: number | null;
    draw?: number | null;
}

export interface WinCoin {
    bet_provider: string;
    home?: number | null;
    away?: number | null;
}

export interface TiedMatch {
    bet_provider: string;
    yes?: number | null;
    no?: number | null;
}

export interface MoneyLineODDS {
    has_draw: boolean;
    odds: MoneyLine[];
}

export interface Total {
    bet_provider: string;
    over?: number | null;
    under?: number | null;
}

export interface TotalODDS {
    line: number;
    totals: Total[];
}

export interface TotalMarkets {
    result_kind: string;
    interval_kind: string;
    main_line?: number | null;
    totals: TotalODDS[];
}

export interface EventFeed {
    id: string; // uuid.UUID
    fixture_id: string;
    tournament_id: number;
    tournament_name: string;
    event_name: string;
    start_time: string; // ISO datetime string
    money_lines: MoneyLineODDS;
    totals: TotalMarkets[];
    win_coins?: WinCoin[] | null;
    tied_matches?: TiedMatch[] | null;
}