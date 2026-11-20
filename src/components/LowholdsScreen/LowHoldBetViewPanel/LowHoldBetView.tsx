import React, { useEffect } from "react";
import { observer } from "mobx-react-lite";
import { useParams } from "react-router-dom";
import { lowHoldStore } from "../../../common/store/LowHoldStore";
import LowHoldBetLines from "./LowHoldBetLines";

const LowHoldBetView = observer(() => {
    const {fixture_id="", selection_config = "" } = useParams<{fixture_id:string, selection_config: string }>();

    useEffect(() => {
        void lowHoldStore.fetchLowHoldBetLines(selection_config);
    }, [selection_config]);

    const store = lowHoldStore;
    // Пока данные не для этого selection_config — показываем скелетон
    const loading = store.linesLoading || store.linesLoadedFor !== selection_config;

    return (
        <LowHoldBetLines
            hold={store.selected_hold}
            odds_lines={store.selected_hold_bet_lines}
            selection_config={selection_config}
            loading={loading}
            error={store.linesError}
        />
    );
});

export default LowHoldBetView;
