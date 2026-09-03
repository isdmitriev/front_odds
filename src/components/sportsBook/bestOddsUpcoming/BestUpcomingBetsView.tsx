import {useState, useEffect} from "react";
import {EventODD} from "../eventOdd";
import type {BestODD} from "../bestOdds/bestOdd";
import BestOddsResponse from "../bestOdds/bestOdd";
import BestOddsList from "./BestOddsList";

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';
export default function BestUpcomingBetsView() {
    const [bestUpcomingBets, setBestUpcomingBets] = useState<BestODD[]>([]);
    useEffect(() => {
        let cancelled = false;

        async function getBestOdds() {
            try {
                const response = await fetch(`${API_BASE_URL}/odds/get-best-upcoming-odds`, {
                    headers: {
                        'Content-Type': 'application/json',
                        'ngrok-skip-browser-warning': 'true',
                    },
                });
                if (!response.ok) throw new Error(`Request failed: ${response.status}`);

                const data: BestOddsResponse = await response.json();
                if (!cancelled) setBestUpcomingBets(data.odds_list);
            } catch (e) {

            } finally {

            }
        }
        getBestOdds();


        return () => {
            cancelled = true;
        };

    }, [])
    return (<div>
        <BestOddsList odds={bestUpcomingBets}/>

    </div>);

}