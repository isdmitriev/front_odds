export interface MainOddsData {
    fixture_id: string;
    home_team: string;
    away_team: string;
    event_name: string;
    start_time: string; // ISO 8601 (datetime приходит из JSON строкой)
    home_max_price: number;
    away_max_price: number;
    home_avg_price: number;
    away_avg_price: number;
    home_max_book: string;
    away_max_book: string;
    home_max_link?: string | null;
    away_max_link?: string | null;

    polymarket_home_price?: number | null;
    polymarket_away_price?: number | null;
}

export default interface OddsDataResponse {
    market_type: string;
    main_odds?: MainOddsData[] | null;
}