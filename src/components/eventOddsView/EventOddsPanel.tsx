import {useParams, useSearchParams} from "react-router-dom";
import {useEffect, useState} from "react";
import BetEventOdds from "./eventOdds";

import EventOddsTable from "./EventOddsTable";

let API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

export default function EventOddsPanel() {
    const [odds, setOdds] = useState<BetEventOdds | null>(null);
    const [status, setStatus] = useState<"loading" | "success" | "not_found" | "error">("loading");
    const {fixture_id} = useParams<{ fixture_id: string }>();
    const [searchParams] = useSearchParams();
    const table_name = searchParams.get('table_name');

    useEffect(() => {
        console.log('fixture_id =', fixture_id, 'table_name =', table_name);
        let cancelled = false;

        async function getEventOdds() {
            // Если fixture_id нет, сразу выходим
            if (!fixture_id) {
                setStatus('not_found');
                return;
            }

            setStatus('loading');

            try {
                const url = new URL(`${API_BASE_URL}/odds/get-bet-event`);
                url.searchParams.append('fixture_id', fixture_id);
                if (table_name) {
                    url.searchParams.append('table_name', table_name);
                }

                console.log('fetching', url.toString());
                const response = await fetch(url.toString(), {
                    headers: {
                        'Content-Type': 'application/json',
                        'ngrok-skip-browser-warning': 'true',
                    },
                });
                console.log(response.status);

                // Если сервер вернул 204 No Content или 404 Not Found
                if (response.status === 204 || response.status === 404) {
                    if (!cancelled) setStatus('not_found');
                    return; // ВАЖНО: прерываем выполнение, чтобы не вызывать response.json()
                }

                if (!response.ok) {

                    throw new Error(`Request failed with status: ${response.status}`);
                }

                const data: BetEventOdds = await response.json();
                console.log(data);

                if (!cancelled) {
                    setOdds(data);
                    setStatus('success');
                }
            } catch (e) {
                if (!cancelled) {

                    setStatus('error');
                }
            }
        }

        getEventOdds();

        return () => {
            cancelled = true;
        };
    }, [fixture_id, table_name]);
    if (status === 'loading') {
        return <div>Loading odds...</div>;
    }

    if (status === 'error') {
        return <div>Failed to load odds. Please try again later.</div>;
    }

    if (status === 'not_found' || !odds) {
        return <p className="eo__empty">No odds for this event yet.</p>;
    }

    return <EventOddsTable event={odds}/>;
    // Обработка разных состояний интерфейса

}