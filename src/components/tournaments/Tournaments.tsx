import React from 'react';
import { useEffect, useState } from 'react';
import TournamentList, { TournamentsList } from './TournamentList';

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

export default function Tournaments () {
    const [tournaments, setTournaments] = useState<TournamentsList|null>(null);
    useEffect(() => {
        const controller = new AbortController();

        async function getTournaments() {
            try {
                const response = await fetch('http://127.0.0.1:8000/tournaments/get-all', {signal: controller.signal})
                if (!response.ok) {
                    throw new Error(`HTTP error: ${response.status}`);
                }
                const data: TournamentsList = await response.json();
                setTournaments(data);
                console.log(data)
            } catch (e) {

            } finally {

            }
        }
        getTournaments();

        return () => controller.abort();
    }, []);
    return(<div>
        <h1>
            tournaments
        </h1>
        <div>
            <TournamentList tournaments={tournaments?.tournaments?? []}/>
        </div>
    </div>);
}

