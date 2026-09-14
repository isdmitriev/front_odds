import React, {useEffect, useState} from 'react';
import BestOddsResponse from "./bestOdd";
import {useNavigate} from "react-router-dom";
import BestOddsList from "./BestOddsList";
import {ApiClient} from "../../../common/apiClient/ApiClient";


let API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';
export default function BestOddsView() {
    const [bestOdds, setBestOdds] = useState<BestOddsResponse>();
    const navigate = useNavigate();
    useEffect(() => {
        let cancelled = false;

        async function getBestOdds() {
            const data: BestOddsResponse | null = await new ApiClient(navigate).getResponseData<BestOddsResponse>(`${API_BASE_URL}/odds/get-best-odds`, navigate);
            if (!cancelled && data !== null) {
                setBestOdds(data);
            }


        }

        getBestOdds();
        return () => {
            cancelled = true;
        };

    }, [navigate])
    return (<div>
        <BestOddsList odds={bestOdds?.odds_list ?? []}/>
    </div>)

}



