import {observer} from "mobx-react-lite";
import {useParams} from "react-router-dom";

import ArbitrageLines from "./ArbitrageLines";
import {useEffect} from "react";
import {arbitragesStore} from "../../../common/store/ArbitragesStore";

const ArbitrageBetViewPanel = observer(() => {
    const {selection_config} = useParams<{ selection_config: string }>();

    useEffect(() => {
        arbitragesStore.getArbitrageBetLines(selection_config ?? "");

    }, [selection_config]);

    return (<div>
        <ArbitrageLines arbitrage={arbitragesStore.selectedArbitrageBet}
                        odds_lines={arbitragesStore.selectedArbitrageBetLines}/>

    </div>);

});
export default ArbitrageBetViewPanel;