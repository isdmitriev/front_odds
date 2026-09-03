import TeamsResponse from "../../../common/TeamsResponse";
import {Team} from "../../../common/TeamsResponse";
import {useState, useEffect} from "react";
import HttpClient from "../../../common/HttpClient";
import BestOddsResponse from "../bestOdds/bestOdd";
import TeamsList from "./TeamsList";

export default function TeamsView() {
    const [teams, setTeams] = useState<Team[]>([]);

    useEffect(() => {
        let cancelled = false;

        const fetchTeams = async () => {
            const teams_response: TeamsResponse = await new HttpClient().getTeams();
            if (!cancelled) {
                setTeams(teams_response.all_teams);
            }
        }
        fetchTeams();


        return () => {
            cancelled = true;
        };

    }, []);
    return (<div>
        <TeamsList teams={teams}/>

    </div>);
}