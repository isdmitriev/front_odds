export interface PlayerOdd {
    player_name: string;
    max_price: number;
    avg_price: number;
    max_price_book: string;
    max_price_book_link?: string | null;
    polymarket_price?: number | null;
}

export default interface PlayerOddsdata {
    fixture_id: string;
    start_time: string;            // ISO datetime
    event_name: string;
    home_team: string;
    away_team: string;
    tournament_name: string;
    table_name?: string | null;
    player_odds: PlayerOdd[];     // default: []
}