import BestPlayersOddsResponse from "../../../common/BestPlayersOddsResponse";
import {BestPlayerODD} from "../../../common/BestPlayersOddsResponse";
import {useState} from "react";
import {useEffect} from "react";

import BestPlayersOddsList from "./BestPlayersOddsList";
import {useNavigate} from "react-router-dom";
import {ApiClient} from "../../../common/apiClient/ApiClient";

export default function BestPlayersBetsView() {
    const [bestPlayersOdds, setBestPlayersOdds] = useState<BestPlayerODD[]>([]);
    const navigate = useNavigate();
    useEffect(() => {
        let cancelled = false;

        const fetchBestPlayersOdds = async () => {
            const odds_response: BestPlayersOddsResponse | null = await new ApiClient(navigate).getResponseData<BestPlayersOddsResponse>('http://127.0.0.1:8000/odds/best-players-odds', navigate);
            if (!cancelled && odds_response != null) {
                setBestPlayersOdds(odds_response.odds_list);
            }
        }
        fetchBestPlayersOdds();


        return () => {
            cancelled = true;
        };

    }, [navigate])

    return (<div>
        <BestPlayersOddsList odds={bestPlayersOdds}/>


    </div>);
}