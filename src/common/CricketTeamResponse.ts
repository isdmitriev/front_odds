export interface CricketPlayer {
    id: string; // uuid.UUID сериализуется в строку
    player_name: string;
    gender: string;
    dateOfBirth: string; // ISO 8601 datetime
    age: number;

    logo?: string;
    position?: string;
}

export interface CricketTeam {
    team_name: string;
    team_id: string;
    logo?: string;

    country?: string;
    players_amount?: number;
    abbreviation?: string;
    players?: CricketPlayer[];
}

export default interface CricketTeamResponse {
    teams: CricketTeam[];
}