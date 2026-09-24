export interface Fixture {
    id: string; // UUID
    fixture_id: string;
    start_time: string; // ISO datetime string
    fixture_name: string;
    tournament_name: string;
    home_team: string;
    away_team: string;
    status: string;
}

export default interface LiveFixtures {
    live_fixtures: Fixture[];
}
