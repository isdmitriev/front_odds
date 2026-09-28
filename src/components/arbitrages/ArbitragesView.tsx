import { observer } from "mobx-react-lite";
import {livefixturesStore} from "../../common/store/DataStore";
import {ArbitrageBet} from "../../common/ArbitrageResponse";
import ArbitrageList from "./ArbitrageList";

const ArbitrageView=observer(()=>{
    const arbitrages:ArbitrageBet[]|null=livefixturesStore.arbitrages;
    return (<div>
        <ArbitrageList arbitrages={arbitrages}/>
    </div>);

});

export default ArbitrageView;
