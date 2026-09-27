import { observer } from "mobx-react-lite";
import {useEffect} from "react";
import {livefixturesStore} from "../../../common/store/DataStore";
import BestOddsLiveList from "./BestOddsLiveList";

const BestOddLiveView=observer(()=>{
    useEffect(() => {
        async function loadOdds()
        {
            await livefixturesStore.fetchBestLiveOdds();

        }
        loadOdds();

    }, []);

    return (<div>
        <BestOddsLiveList odds={livefixturesStore.live_best_odds} />
    </div>);

});
export default BestOddLiveView;
