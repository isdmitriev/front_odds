import ValueBetsResponse from "./valueOdds";
import React, {useEffect, useState} from 'react';
import {useNavigate} from "react-router-dom";
import ValueBets from "./ValueBets"

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';
export default function ValueBetsView() {
    const [valueBets, setValueBets] = useState<ValueBetsResponse>();
    const navigate = useNavigate();
    const token = localStorage.getItem('access_token');
    if (!token || token === 'null' || token === 'undefined') {
        navigate('/login', {replace: true});
    }

    useEffect(() => {
        let cancelled = false;

        async function getValueBets() {
            try {
                const response = await fetch(`${API_BASE_URL}/odds/get-value-bets`, {
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        'Content-Type': 'application/json',
                        'ngrok-skip-browser-warning': 'true',
                    },
                });
                if (response.status === 401) {
                    alert('Invalid or expired token');
                    navigate('/login');
                } else if (response.status === 200) {

                    const data: ValueBetsResponse = await response.json();
                    if (!cancelled) setValueBets(data);
                } else {
                    navigate('/error');

                }


            } catch (e) {
                navigate('/error');

            } finally {

            }
        }

        getValueBets();
        return () => {
            cancelled = true;
        };

    }, [])
    return (<div>
        <ValueBets odds={valueBets?.odds_list ?? []}/>
    </div>)
}