export interface CricketTournament {
    id: string;             // uuid
    tournament_id: string;
    tournament_name: string;
    events_count: number;
    fetched_at: string;      // ISO 8601

    category_name?: string | null;
    numerical_id?: number | null;
    live_fixtures?: number | null;
    future_fixtures?: number | null;
}

export default interface CricketTournamentsResponse {
    all_tournaments: CricketTournament[];
}
