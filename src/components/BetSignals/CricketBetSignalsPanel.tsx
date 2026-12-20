import React, { useCallback, useEffect } from "react";
import { observer } from "mobx-react-lite";
import { useNavigate } from "react-router-dom";

import { betSignalsStore } from "../../common/store/BetSignalsStore";
import TournamentGroup from "./TournamentGroup";
import "./CricketBetSignals.css";

/** Match Sheet route. Change it to your route path. */
export const matchSheetPath = (fixtureId: string): string =>
    `/match-sheet/${encodeURIComponent(fixtureId)}`;

const CricketBetSignalsPanel = observer(() => {
    const navigate = useNavigate();

    useEffect(() => {
        betSignalsStore.getPrematchCricketSignals();
    }, []);

    const openMatchSheet = useCallback(
        (fixtureId: string) => navigate(matchSheetPath(fixtureId)),
        [navigate]
    );

    const tournaments = betSignalsStore.cricket_prematch_signals.filter(
        (t) => t.bet_signals && t.bet_signals.length > 0
    );

    return (
        <div className="cricket-signals">
            {tournaments.length === 0 ? (
                <div className="cricket-signals__empty">NO SIGNALS YET</div>
            ) : (
                tournaments.map((t) => (
                    <TournamentGroup
                        key={t.tournament_id ?? t.tournament_name}
                        tournament={t}
                        onOpenMatchSheet={openMatchSheet}
                    />
                ))
            )}
        </div>
    );
});

export default CricketBetSignalsPanel;
