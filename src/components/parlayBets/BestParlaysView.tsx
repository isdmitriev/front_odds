import ParlayBetResponse from "./ParlayBet";
import React, {useEffect, useState} from 'react';
import {useNavigate} from "react-router-dom";
import {ApiClient} from "../../common/apiClient/ApiClient";
import ParlayBets from "./ParlayBets";

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';

export default function BestParlaysView() {
    const [bestParlays, setBestParlays] = useState<ParlayBetResponse>();
    const navigate = useNavigate();

    useEffect(() => {
        let cancelled = false;

        async function loadBestParlays(): Promise<void> {

            const response_data: ParlayBetResponse | null = await new ApiClient(navigate).getResponseData<ParlayBetResponse>(`${API_BASE_URL}/odds/parlays/get-cupons`, navigate)
            if (!cancelled && response_data != null) {
                setBestParlays(response_data);
            }

        }

        loadBestParlays();
    }, [navigate])
    return (<ParlayBets response={bestParlays}/>);
}