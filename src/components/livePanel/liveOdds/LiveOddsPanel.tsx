import { observer } from "mobx-react-lite";
import {livefixturesStore} from "../../../common/store/DataStore";
import BetEventOdds from "../../../common/BetEventOdds";
import{useParams} from "react-router-dom";
import {useSearchParams} from "react-router-dom";
import LiveOddsTable from "./LiveOddsTable";
const LiveOddsPanel = observer(() => {
    // const { fixture_id } = useParams<{ fixture_id: string }>();
    const [searchParams] = useSearchParams();
    const fixture_id = searchParams.get('fixture_id') ?? '';

    const fixtureOdds: BetEventOdds | undefined = livefixturesStore.live_event_odds?.find(
        odd => String(odd.fixture_id) === fixture_id
    );

    if (!fixtureOdds) {
        return <div>Load</div>;
    }

    return (
        <div>
            <LiveOddsTable event={fixtureOdds}/>

        </div>
    );
});
export default LiveOddsPanel;