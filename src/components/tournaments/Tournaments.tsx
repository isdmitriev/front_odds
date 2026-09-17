import React from 'react';
import {useEffect, useState} from 'react';
import TournamentList, {TournamentsList} from './TournamentList';

import {useNavigate} from "react-router-dom";

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';


export default function Tournaments() {
    const [tournaments, setTournaments] = useState<TournamentsList | null>(null);
    const navigate = useNavigate();
    useEffect(() => {
        const controller = new AbortController();

        async function getTournaments() {
            try {
                const response = await fetch(`${API_BASE_URL}/tournaments/v2/get-all`, {
                    signal: controller.signal,
                    headers: {
                        'Content-Type': 'application/json',

                        'ngrok-skip-browser-warning': 'true',
                    }
                });

                if (response.status!==200) {
                    navigate('/error');

                }
                const data = await response.json();

                setTournaments(data);

            } catch (e:any) {
                if (e.name === 'AbortError') {
                    return;
                }

                navigate('/error');

            } finally {

            }
        }

        getTournaments();

        return () => controller.abort();
    }, [navigate]);
    return (<div>
        <h1>
            tournaments
        </h1>
        <div>
            <TournamentList all_tournaments={tournaments?.all_tournaments ?? []}/>
        </div>
    </div>);
}

