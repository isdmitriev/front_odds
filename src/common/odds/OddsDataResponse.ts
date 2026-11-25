import PlayerOddsdata from "./PlayerOdds";
import PlayerTotalOddsData from "./PlayerTotalsOdds";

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
    table_name?: string|null;
    home_max_link?: string | null;
    away_max_link?: string | null;

    polymarket_home_price?: number | null;
    polymarket_away_price?: number | null;
}

export interface TotalOddData {
    line: number;
    best_over_price: number;
    best_under_price: number;
    avg_over_price: number;
    avg_under_price: number;
    best_over_book: string;
    best_under_book: string;
    best_over_book_link: string | null; // в Python нет значения по умолчанию, поле обязательное, но может быть null
    best_under_book_link: string | null;

    polymarket_over_price?: number | null;
    polymarket_under_price?: number | null;
}

export interface TotalOddsData {
    fixture_id: string;
    home_team: string;
    away_team: string;
    event_name: string;
    table_name: string;
    start_time: string;
    total_type: string;
    team_name?: string;
    player_name?: string;
    // ISO 8601

    totals?: TotalOddData[]; // в Python по умолчанию []
}

export default interface OddsDataResponse {
    market_type: string;
    main_odds?: MainOddsData[] | null;
    totals: TotalOddsData[] | null;
    player_odds:PlayerOddsdata[]|null;
    player_totals:PlayerTotalOddsData[]|null;

}