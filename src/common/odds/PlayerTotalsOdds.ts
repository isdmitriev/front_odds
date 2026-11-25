export interface PlayerTotalOddData {
    player: string;
    line: number;
    best_over_price: number;
    best_under_price: number;
    avg_over_price: number;
    avg_under_price: number;
    best_over_book: string;
    best_under_book: string;
    best_over_book_link?: string | null;
    best_under_book_link?: string | null;
    polymarket_over_price?: number | null;
    polymarket_under_price?: number | null;
}

export default interface PlayerTotalOddsData {
    fixture_id: string;
    home_team: string;
    away_team: string;
    event_name: string;
    start_time: string;           // ISO datetime
    table_name?: string | null;
    totals: PlayerTotalOddData[]; // default: []
}