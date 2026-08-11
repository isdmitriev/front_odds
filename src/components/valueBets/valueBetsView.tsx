import ValueBetsResponse from "./valueOdds";
import React, {useEffect, useState} from 'react';

import ValueBets from "./ValueBets"

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';
export default function ValueBetsView() {
    const [valueBets, setValueBets] = useState<ValueBetsResponse>();
    const [error, setError] = useState<string>();
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        let cancelled = false;

        async function getValueBets() {
            try {
                const response = await fetch(`${API_BASE_URL}/odds/get-value-bets`, {
                    headers: {
                        'Content-Type': 'application/json',
                        'ngrok-skip-browser-warning': 'true',
                    },
                });
                if (!response.ok) throw new Error(`Request failed: ${response.status}`);

                const data: ValueBetsResponse = await response.json();
                if (!cancelled) setValueBets(data);
            } catch (e) {
                if (!cancelled) setError(e instanceof Error ? e.message : 'Request failed');
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        getValueBets();
        return () => {
            cancelled = true;
        };

    })
    return (<div>
        <ValueBets odds={valueBets?.odds_list ?? []}/>
    </div>)
}