export interface Team {
    name: string;
    id: number;
}

export default interface TeamsResponse {
    all_teams: Team[];
}