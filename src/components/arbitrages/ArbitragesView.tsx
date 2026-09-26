import { observer } from "mobx-react-lite";
import {livefixturesStore} from "../../common/store/DataStore";
import {ArbitrageBet} from "../../common/ArbitrageResponse";

const ArbitrageView=observer(()=>{
    const arbitrages:ArbitrageBet[]|null=livefixturesStore.arbitrages;
    return (<div>

    </div>);

});