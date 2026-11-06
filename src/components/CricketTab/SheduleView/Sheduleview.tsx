import {observer} from "mobx-react-lite";
import {sheduleStore} from "../../../common/store/SheduleStore";
import ScheduleTable from "./ScheduleTable";

const SheduleView = observer(() => {

    return (<div>
        <ScheduleTable games={sheduleStore.shedule_feed?.all_matches??[]}/>


    </div>);

});

export default SheduleView;