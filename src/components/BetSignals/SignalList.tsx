import React, { useMemo, useState } from "react";

import { CricketEventSignals, SignalBet } from "../../common/BetSignals";
import { formatEdge, formatMarket, formatPct } from "./formatters";

/** Rows shown before "Show all" */
const COLLAPSED_ROWS = 4;

/** There is no signal id, so a signal is identified by its market fields */
const sameSignal = (a: SignalBet, b: SignalBet): boolean =>
    a.market_kind === b.market_kind &&
    a.interval_kind === b.interval_kind &&
    a.result_kind === b.result_kind &&
    a.selection_kind === b.selection_kind &&
    a.selection_config === b.selection_config &&
    a.line === b.line &&
    (a.player ?? null) === (b.player ?? null);

interface SignalListProps {
    event: CricketEventSignals;
    onOpenMatchSheet: (fixtureId: string) => void;
}

const SignalList: React.FC<SignalListProps> = ({ event, onOpenMatchSheet }) => {
    const [expanded, setExpanded] = useState(false);

    const signals = useMemo(
        () =>
            (event.all_signals ?? [])
                .filter((s) => !sameSignal(s, event.best_signal))
                .sort((a, b) => b.edge_pct - a.edge_pct),
        [event.all_signals, event.best_signal]
    );

    if (signals.length === 0) return null;

    const visible = expanded ? signals : signals.slice(0, COLLAPSED_ROWS);
    const hidden = signals.length - visible.length;

    return (
        <div className="sig-list">
            <div className="sig-list__head">
                <span>OTHER SIGNALS</span>
                <span>FAIR % · EDGE</span>
            </div>

            <ul className="sig-list__rows">
                {visible.map((s, i) => (
                    <li key={`${s.market_kind}-${s.interval_kind}-${s.selection_kind}-${s.line}-${s.player ?? ""}-${i}`}>
                        <button
                            type="button"
                            className="sig-list__row"
                            onClick={() => onOpenMatchSheet(event.fixture_id)}
                        >
                            <span className="sig-list__code">S{String(i + 1).padStart(2, "0")}</span>
                            <span className="sig-list__label">{formatMarket(s)}</span>
                            <span className="sig-list__fair">{formatPct(s.fair_pct)}</span>
                            <span className={`sig-list__edge${s.edge_pct < 0 ? " sig-list__edge--neg" : ""}`}>
                                {formatEdge(s.edge_pct)}
                            </span>
                        </button>
                    </li>
                ))}
            </ul>

            {signals.length > COLLAPSED_ROWS && (
                <button
                    type="button"
                    className="sig-list__more"
                    onClick={() => setExpanded((v) => !v)}
                    aria-expanded={expanded}
                >
                    {expanded ? "SHOW LESS" : `SHOW ALL · +${hidden}`}
                </button>
            )}
        </div>
    );
};

export default SignalList;
