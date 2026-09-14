import {useState, useEffect} from "react";
import {ApiClient} from "../../../common/apiClient/ApiClient";
import type {BestODD} from "../bestOdds/bestOdd";
import BestOddsResponse from "../bestOdds/bestOdd";
import BestOddsList from "./BestOddsList";
import {useNavigate} from "react-router-dom";

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://127.0.0.1:8000';
export default function BestUpcomingBetsView() {
    const [bestUpcomingBets, setBestUpcomingBets] = useState<BestODD[]>([]);
    const navigate = useNavigate();
    useEffect(() => {
        let cancelled = false;

        async function getBestOdds() {
            const data: BestOddsResponse | null = await new ApiClient(navigate).getResponseData<BestOddsResponse>(`${API_BASE_URL}/odds/get-best-upcoming-odds`, navigate)

            if (!cancelled && data != null) {
                setBestUpcomingBets(data.odds_list);
            }
        }

        getBestOdds();


        return () => {
            cancelled = true;
        };

    }, [navigate])
    return (<div>
        <BestOddsList odds={bestUpcomingBets}/>

    </div>);

}