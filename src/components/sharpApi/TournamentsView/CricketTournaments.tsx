import React from 'react';
import {useEffect, useState} from 'react';
import CricketTournamentList from './CricketTournamentList';
import CricketTournamentsResponse from './cricket_tournament_model';

import {useNavigate} from "react-router-dom";

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';
// TODO: поправь на реальный эндпоинт крикета, если он другой
const CRICKET_TOURNAMENTS_URL = `${API_BASE_URL}/sharp-api/feed/tournaments/get-all`;


export default function CricketTournaments() {
    const [tournaments, setTournaments] = useState<CricketTournamentsResponse | null>(null);
    const navigate = useNavigate();
    useEffect(() => {
        const controller = new AbortController();

        async function getTournaments() {
            try {
                const response = await fetch(CRICKET_TOURNAMENTS_URL, {
                    signal: controller.signal,
                    headers: {
                        'Content-Type': 'application/json',

                        'ngrok-skip-browser-warning': 'true',
                    }
                });

                if (response.status !== 200) {
                    navigate('/error');
                    return;
                }
                const data: CricketTournamentsResponse = await response.json();

                setTournaments(data);

            } catch (e: any) {
                if (e.name === 'AbortError') {
                    return;
                }

                navigate('/error');
            }
        }

        getTournaments();

        return () => controller.abort();
    }, [navigate]);
    return (<div>
        <h1>
            cricket tournaments
        </h1>
        <div>
            <CricketTournamentList all_tournaments={tournaments?.all_tournaments ?? []}/>
        </div>
    </div>);
}
