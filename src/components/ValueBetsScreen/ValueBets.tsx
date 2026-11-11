import React from "react";
import ValueBetRow from "./ValueBetRow";
import { betKey, EventOddEV } from "./valueBetsFormat";

interface Props {
    odds: EventOddEV[];
    loading?: boolean;
}

export default function ValueBets({ odds, loading = false }: Props) {
    if (loading) {
        return (
            <div className="vb-list" aria-busy="true">
                {Array.from({ length: 6 }, (_, i) => (
                    <div key={i} className="vb-row vb-row--skeleton" />
                ))}
            </div>
        );
    }

    if (odds.length === 0) {
        return <div className="vb-empty">No value bets match your filters</div>;
    }

    return (
        <div className="vb-list">
            {odds.map((bet) => (
                <ValueBetRow key={betKey(bet)} bet={bet} />
            ))}
        </div>
    );
}
