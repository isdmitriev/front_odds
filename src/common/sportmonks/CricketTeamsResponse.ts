export interface Position {
    id: number;
    name: string;
}

export interface Player {
    id: number;
    fullname: string | null;
    image_path: string | null;
    dateofbirth: string | null;
    battingstyle: string | null;
    bowlingstyle: string | null;
    position: Position | null;
}

export interface TeamWithSquad {
    id: number;
    name: string;
    code: string | null;
    image_path: string | null;
    squad: Player[];
}

export interface TeamSquadResponse {
    data: TeamWithSquad;
}

export default interface CricketTeamsResponse {
    teams: TeamSquadResponse[];
}