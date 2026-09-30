import React from 'react';
import type {ArbitrageBet} from "../../common/ArbitrageResponse";
import ArbitrageCard from "./ArbitrageCard";
import './Arbitrages.css';

export interface ArbitrageListProps {
    arbitrages: ArbitrageBet[] | null;
}

const ArbitrageList: React.FC<ArbitrageListProps> = ({arbitrages}) => {
    if (!arbitrages || arbitrages.length === 0) {
        return (
            <div className="arb">
                <p className="arb__empty">No arbitrage opportunities.</p>
            </div>
        );
    }

    return (
        <div className="arb">
            <div className="arb__grid">
                {arbitrages.map((bet, i) => (
                    <ArbitrageCard key={`${bet.event_id}:${bet.market_type}:${i}`} bet={bet}/>
                ))}
            </div>
        </div>
    );
};

export default ArbitrageList;
