import React, { useEffect, useState } from 'react';
import EventMarkets from './fixturesMarkets';
import FixturesList from './FixturesList';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

export default function FixturesView() {
    const [eventMarkets, setEventMarkets] = useState<EventMarkets[]>([]);
    const [error, setError] = useState<string>();
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let cancelled = false;

        async function loadOdds() {
            try {
                const response = await fetch(`${API_BASE_URL}/odds/event-markets/all`, {
                    headers: {
                        'Content-Type': 'application/json',
                        'ngrok-skip-browser-warning': 'true',
                    },
                });
                if (!response.ok) throw new Error(`Request failed: ${response.status}`);

                const dataResp= await response.json();
                const data=dataResp.markets;

                if (cancelled) return;

                setEventMarkets(data);
                localStorage.setItem('eventMarkets', JSON.stringify(dataResp));
            } catch (e) {
                if (!cancelled) setError(e instanceof Error ? e.message : 'Request failed');
            } finally {
                if (!cancelled) setLoading(false);
            }
        }

        loadOdds();
        return () => {
            cancelled = true;
        };
    }, []);

    return (
        <section>
            <h1 className="app-page-title">Events</h1>

            {loading && <p>Loading events…</p>}
            {error && <p>Could not load events: {error}</p>}
            {!loading && !error && <FixturesList events={eventMarkets} />}
        </section>
    );
}
