import {useEffect, useState} from "react";
import {useParams} from "react-router-dom";
import BestOddsResponse, {BestODD} from "../bestOdds/bestOdd";
import BestOddsList from "../bestOddsUpcoming/BestOddsList";
import HttpClient from "../../../common/HttpClient";

export default function BestTeamOddsView() {

    const {teamId} = useParams<{ teamId: string }>();

    const [odds, setodds] = useState<BestODD[]>([]);
    useEffect(() => {
        let cancelled = false;

        const fetchTeamOdds = async () => {
            const teamIdNumber = Number(teamId);
            const odds_response: BestOddsResponse = await new HttpClient().getTeamBestOdds(teamIdNumber);
            if (!cancelled) {
                setodds(odds_response.odds_list);
            }
        }
        fetchTeamOdds();


        return () => {
            cancelled = true;
        };
    }, [teamId]);
    return (<div><BestOddsList odds={odds}/></div>
    );

}