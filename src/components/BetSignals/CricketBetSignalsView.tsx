import React, { useEffect } from "react";
import { observer } from "mobx-react-lite";

import {betSignalsStore} from "../../common/store/BetSignalsStore";

const CricketBetSignalsPanel=observer(()=>{
    useEffect(() => {
        betSignalsStore.getPrematchCricketSignals();
    }, []);

    return (<div>

    </div>)
});