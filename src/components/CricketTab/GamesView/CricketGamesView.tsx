import {useEffect,useState} from "react";
import {useNavigate} from "react-router-dom";
import {Game} from "../../../common/CricketGame";
import{GamesResponse} from "../../../common/TournamentGameResponse";
import HttpClient from "../../../common/HttpClient";
import GamesList from "./GamesList";

export default function CricketGamesView() {
    const [games, setGames] = useState<Game[]>([]);
    const navigate = useNavigate();
    const [loading, setLoading] = useState<boolean>(true);
    useEffect(() => {
        let cancelled = false;

        const fetchGames = async () => {
            const client = new HttpClient();
            const response:GamesResponse| null = await client.getGamesResponse();
            if (cancelled) {
                return;
            }
            if (response === null) {
                navigate('/error');
                return;
            }
            setGames(response.all_games)
            setLoading(false);
        };

        fetchGames();
        return () => {
            cancelled = true;
        };
    }, [navigate]);
    return(<div>
        <GamesList games={games}/>

    </div>);
}