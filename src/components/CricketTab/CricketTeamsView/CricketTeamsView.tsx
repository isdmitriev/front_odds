import { observer } from "mobx-react-lite";
import {sheduleStore} from "../../../common/store/SheduleStore";
import TeamsList from "./TeamsList";

const CricketTeamsView= observer(()=>{

    return(<div>
        <TeamsList teams={sheduleStore.shedule_feed?.teams??[]}/>

    </div>);

});

export default CricketTeamsView;