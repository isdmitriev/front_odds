

export interface CricketGame {
    game_id: string;
    game_format: string;
    start_time: string; // ISO 8601 datetime (Date сериализуется в строку в JSON)
    event_name: string;
    home_team: string;
    away_team: string;
    league_Name: string;
    league_id?: string;
    country?: string;
    home_logo?: string;
    away_logo?: string;
    venue?:string;
    venue_logo?: string;
}
export default interface SheduleResponse{
    all_matches: CricketGame[];
}