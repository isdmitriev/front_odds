import HttpClient from "../../common/HttpClient";
import {useEffect, useState} from "react";
import {useLocation, useNavigate, useParams} from "react-router-dom";
import {TeamWithSquad} from "../../common/sportmonks/CricketTeamsResponse";
import CricketPlayersList from "./CricketPlayersList";

export default function CricketTeamPlayersView() {
    const {team_id} = useParams<{ team_id: string }>();
    const location = useLocation();
    const navigate = useNavigate();

    // Команда передаётся из списка через state ссылки; при прямом заходе — грузим заново.
    const passedTeam = (location.state as { team?: TeamWithSquad } | null)?.team;
    const [team, setTeam] = useState<TeamWithSquad | null>(
        passedTeam && String(passedTeam.id) === team_id ? passedTeam : null,
    );

    useEffect(() => {
        if (team) {
            return;
        }
        let cancelled = false;

        const fetchTeam = async () => {
            const client = new HttpClient();
            const response = await client.getCricketTeams();
            if (cancelled) {
                return;
            }
            const found = response?.teams
                ?.map((t) => t.data)
                .find((t) => String(t.id) === team_id);
            if (!found) {
                navigate('/error');
                return;
            }
            setTeam(found);
        };

        fetchTeam();
        return () => {
            cancelled = true;
        };
    }, [team, team_id, navigate]);

    return (<div>
        <CricketPlayersList team={team}/>
    </div>);
}
