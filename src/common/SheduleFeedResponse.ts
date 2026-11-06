import {CricketGame} from "./SheduleResponse";
import {CricketTeam} from "./CricketTeamResponse";

export default interface SheduleFeedResponse {
    all_matches: CricketGame[];
    teams: CricketTeam[];
}

