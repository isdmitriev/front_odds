interface TotalOdd {
    bet_provider: string;
    interval_kind: string;
    result_kind: string;
    line: number;
    over?: number | null;
    under?: number | null;
}

interface TeamTotalHomeOdd {
    bet_provider: string;
    interval_kind: string;
    result_kind: string;
    line: number;
    over?: number | null;
    under?: number | null;
}

interface TeamTotalAwayOdd {
    bet_provider: string;
    interval_kind: string;
    result_kind: string;
    line: number;
    over?: number | null;
    under?: number | null;
}


interface MoneyLineOdd {
    bet_provider: string;
    interval_kind: string;
    result_kind: string;
    draw?: number | null;
    home?: number | null;
    away?: number | null;
}

interface TiedMatchOdd {
    bet_provider: string;
    interval_kind: string;
    result_kind: string;
    yes?: number | null;
    no?: number | null;
}

interface WinCoinOdd {
    interval_kind: string;
    result_kind: string;
    bet_provider: string;
    home?: number | null;
    away?: number | null;
}

export default interface EventMarkets {
    id: string; // uuid.UUID -> string
    fixture_id: string;
    tournament_id: number;
    tournament_name: string;
    event_name: string;
    start_time: string; // datetime -> ISO string (или Date, если парсите)
    totals: TotalOdd[];
    team_totals_home: TeamTotalHomeOdd[];
    team_totals_away: TeamTotalAwayOdd[];
    money_lines: MoneyLineOdd[];
    tied_match_odds: TiedMatchOdd[];
    wincoin_odds: WinCoinOdd[];
}
