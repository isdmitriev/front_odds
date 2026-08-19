import ParlayBetResponse from "./ParlayBet";
import React, {useEffect, useState} from 'react';
import ValueBetsResponse from "../valueBets/valueOdds";
import ParlayBets from "./ParlayBets";

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

export default function BestParlaysView() {
    const [bestParlays, setBestParlays] = useState<ParlayBetResponse>();

    useEffect(() => {
        let cancelled = false;

        async function loadBestParlays(): Promise<void> {
            try {
                const response = await fetch(`${API_BASE_URL}/odds/parlays/get-cupons`, {
                    headers: {
                        'Content-Type': 'application/json',
                        'ngrok-skip-browser-warning': 'true',
                    },
                });
                if (!response.ok) throw new Error(`Request failed: ${response.status}`);

                const data: ParlayBetResponse = await response.json();
                if (!cancelled) setBestParlays(data);
            } catch (e) {

            } finally {

            }
        }

        loadBestParlays();
    },[])
    return (<ParlayBets response={bestParlays}/>);
}