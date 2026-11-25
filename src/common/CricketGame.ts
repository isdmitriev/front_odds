export interface Game {
    fixture_id: string;
    tournament_name: string;
    tournament_id: string;
    home_team: string;
    away_team: string;
    event_name: string;
    start_time: string;          // datetime с бэка придёт ISO-строкой
    home_max_price: number;
    away_max_price: number;
    home_max_book: string;
    away_max_book: string;
    table_name?: string|null;
    home_max_link?: string | null;
    away_max_link?: string | null;
    home_logo?: string | null;
    away_logo?: string | null;
    points?: number | null;
    over_max?: number | null;
    under_max?: number | null;
}

export default interface TournamentGame {
    tournament_name: string;
    tournament_id: string;
    games: Game[];
}