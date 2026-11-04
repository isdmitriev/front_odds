import TournamentGame, {Game} from "./CricketGame";
export default interface TournamentGameResponse {
    all_tournaments: TournamentGame[];
}
export interface GamesResponse{
    all_games: Game[];
}