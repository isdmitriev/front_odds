import TeamsResponse from "../../../common/TeamsResponse";
import {Team} from "../../../common/TeamsResponse";
import {useState, useEffect} from "react";
import HttpClient from "../../../common/HttpClient";
import {useNavigate} from "react-router-dom";
import TeamsList from "./TeamsList";

export default function TeamsView() {
    const navigate = useNavigate();
    const [teams, setTeams] = useState<Team[]>([]);

    useEffect(() => {
        let cancelled = false;

        const fetchTeams = async (token: string) => {
            const teams_response: TeamsResponse = await new HttpClient().getTeams(token);
            if (!cancelled) {
                setTeams(teams_response.all_teams);
            }
        }
        const token = localStorage.getItem('access_token');
        if (token) {
            fetchTeams(token);
        } else {
            navigate('/login');
        }


        return () => {
            cancelled = true;
        };

    }, [navigate]);
    return (<div>
        <TeamsList teams={teams}/>

    </div>);
}