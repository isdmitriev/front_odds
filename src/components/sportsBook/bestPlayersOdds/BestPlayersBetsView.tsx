import BestPlayersOddsResponse from "../../../common/BestPlayersOddsResponse";
import {BestPlayerODD} from "../../../common/BestPlayersOddsResponse";
import {useState} from "react";
import {useEffect} from "react";
import HttpClient from "../../../common/HttpClient";
import BestPlayersOddsList from "./BestPlayersOddsList";

export default function BestPlayersBetsView() {
    const [bestPlayersOdds, setBestPlayersOdds] = useState<BestPlayerODD[]>([]);
    useEffect(() => {
        let cancelled = false;

        const fetchBestPlayersOdds = async () => {
            const odds_response: BestPlayersOddsResponse = await new HttpClient().getBestPlayersOdds();
            if (!cancelled) {
                setBestPlayersOdds(odds_response.odds_list);
            }
        }
        fetchBestPlayersOdds();


        return () => {
            cancelled = true;
        };

    }, [])

    return (<div>
        <BestPlayersOddsList odds={bestPlayersOdds}/>


    </div>);
}