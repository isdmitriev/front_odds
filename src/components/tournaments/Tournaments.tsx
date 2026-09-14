import React from 'react';
import {useEffect, useState} from 'react';
import TournamentList, {TournamentsList} from './TournamentList';
import {Tournament} from "./tournament_model";
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

// interface Tournament {
//     tournament_id: number
//     tournament_slug: string
//     tournament_name: string
//     category_slug: string
//     category_name: string
//     future_fixtures: number
//     upcoming_fixtures: number
//     live_fixtures: number
//
// }
//
// interface TournamentsList {
//     tournaments: Tournament[]
// }

export default function Tournaments() {
    const [tournaments, setTournaments] = useState<TournamentsList|null>(null);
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
                if (!response.ok) {
                    throw new Error(`HTTP error: ${response.status}`);
                }
                const data = await response.json();
                localStorage.setItem('feedData', JSON.stringify(data));
                setTournaments(data);

            } catch (e) {

            } finally {

            }
        }

        getTournaments();

        return () => controller.abort();
    }, []);
    return (<div>
        <h1>
            tournaments
        </h1>
        <div>
            <TournamentList all_tournaments={tournaments?.all_tournaments ?? []}/>
        </div>
    </div>);
}

