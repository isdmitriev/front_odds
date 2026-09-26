import { observer } from "mobx-react-lite";
import LiveFixturesList from "./LiveFixturesList";
import {livefixturesStore} from "../../common/store/DataStore";

const LiveEventsView= observer(()=>{

    return(<div>
        <LiveFixturesList fixtures={livefixturesStore.live_fixtures}/>
    </div>);

});

export default LiveEventsView;