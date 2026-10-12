import HttpClient from "../../common/HttpClient";
import {useEffect, useState} from "react";
import {useNavigate} from "react-router-dom";
import CricketTeamsResponse from "../../common/sportmonks/CricketTeamsResponse";
import {TeamWithSquad} from "../../common/sportmonks/CricketTeamsResponse";
import CricketTeamsList from "./CricketTeamsList";

export default function CricketTeamsView() {
    const [teams, setTeams] = useState<TeamWithSquad[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const navigate = useNavigate();

    useEffect(() => {
        let cancelled = false;

        const fetchTeams = async () => {
            const client = new HttpClient();
            const response: CricketTeamsResponse | null = await client.getCricketTeams();
            if (cancelled) {
                return;
            }
            if (response === null) {
                navigate('/error');
                return;
            }
            setTeams((response.teams ?? []).map((t) => t.data));
            setLoading(false);
        };

        fetchTeams();
        return () => {
            cancelled = true;
        };
    }, [navigate]);

    return (<div>
        <CricketTeamsList teams={teams} loading={loading}/>
    </div>);
}
