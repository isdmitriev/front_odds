import {observer} from "mobx-react-lite";
import {useParams} from "react-router-dom";
import {arbitragesStore} from "../../../common/store/ArbitragesStore";
import {ArbitrageBet} from "../../../common/ArbitrageResponse";
import ArbitrageCalculator from "./ArbitrageCalculator";

const ArbitragebetCalculator=observer(()=>{
    const {arbitrage_id} = useParams<{ arbitrage_id: string }>();

    const arbitrage:ArbitrageBet|null=arbitragesStore.getArbitragebetById(arbitrage_id);

    return(<div>
        <ArbitrageCalculator arbitrage={arbitrage}/>

    </div>)

});
export default ArbitragebetCalculator;