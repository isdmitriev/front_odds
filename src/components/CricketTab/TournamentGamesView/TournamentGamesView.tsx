import {useEffect, useState} from "react";
import {useNavigate} from "react-router-dom";
import TournamentGameResponse, {GamesResponse} from "../../../common/TournamentGameResponse";
import HttpClient from "../../../common/HttpClient";
import TournamentGame from "../../../common/CricketGame";
import TournamentAccordion from "./TournamentAccordion";

export default function TournamentGamesView() {
    const [tournamentGames, setTournamentGames] = useState<TournamentGame[]>([]);
    let navigate = useNavigate();
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        let cancelled = false;

        const fetchTournaments = async () => {
            const client = new HttpClient();
            const response: TournamentGameResponse | null = await client.getTournamentGamesResponse();
            if (cancelled) {
                return;
            }
            if (response === null) {
                navigate('/error');
                return;
            }
            setTournamentGames(response.all_tournaments)
            setLoading(false);
        };

        fetchTournaments();
        return () => {
            cancelled = true;
        };
    }, [navigate]);

    return (<div>
        <TournamentAccordion tournaments={tournamentGames}/>
    </div>)
}