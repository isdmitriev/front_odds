import React, { useEffect, useState } from 'react';
import OddsList from './eventOdd';
import OddsTable from './OddsTable';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

export default function OddsView() {
    const [odds, setOdds] = useState<OddsList>();
    const [error, setError] = useState<string>();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;

        async function getOdds() {
            try {
                const response = await fetch(`${API_BASE_URL}/odds/get-all`, {
                    headers: {
                        'Content-Type': 'application/json',
                        'ngrok-skip-browser-warning': 'true',
                    },
                });
                if (!response.ok) throw new Error(`Request failed: ${response.status}`);

                const data: OddsList = await response.json();
                if (!cancelled) setOdds(data);
            } catch (e) {
                if (!cancelled) setError(e instanceof Error ? e.message : 'Request failed');
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        getOdds();
        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <section>
            <h1 className="app-page-title">Sportsbooks</h1>

            {loading && <p>Loading odds…</p>}
            {error && <p>Could not load odds: {error}</p>}
            {!loading && !error && <OddsTable odds={odds?.all_odds ?? []} />}
        </section>
    );
}
