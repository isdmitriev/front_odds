export interface CricketFixture {
    id: string;           // uuid
    fixture_id: string;
    start_time: string;    // ISO 8601
    fixture_name: string;
    tournament_name: string;
    fetched_at: string;    // ISO 8601

    home_team: string;
    away_team: string;
    status: string;
}
export default interface CricketFixturesResponse{
    all_fixtures: CricketFixture[];
}
