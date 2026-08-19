import React, {useEffect, useState} from 'react';
import BestOddsResponse from "./bestOdd";
import BestOddsTable from "./BestOddsTable";
import BestOddsList from "./BestOddsList";


const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';
export default function BestOddsView() {
    const [bestOdds, setBestOdds] = useState<BestOddsResponse>();
    useEffect(() => {
        let cancelled = false;

        async function getBestOdds() {
            try {
                const response = await fetch(`${API_BASE_URL}/odds/get-best-odds`, {
                    headers: {
                        'Content-Type': 'application/json',
                        'ngrok-skip-browser-warning': 'true',
                    },
                });
                if (!response.ok) throw new Error(`Request failed: ${response.status}`);

                const data: BestOddsResponse = await response.json();
                if (!cancelled) setBestOdds(data);
            } catch (e) {

            } finally {

            }
        }

        getBestOdds();
        return () => {
            cancelled = true;
        };

    },[])
    return (<div>
        <BestOddsList odds={bestOdds?.odds_list ?? []}/>
    </div>)

}



