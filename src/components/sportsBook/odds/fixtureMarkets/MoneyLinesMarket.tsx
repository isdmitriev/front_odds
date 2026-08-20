import React, { useMemo } from 'react';
import OutcomeMarketTable, {
    groupOutcomeOdds,
    OutcomeDef,
} from './OutcomeMarketTable';
import type EventMarkets from '../fixturesMarkets';

const OUTCOMES: OutcomeDef[] = [
    { key: 'home', label: 'Home' },
    { key: 'draw', label: 'Draw' },
    { key: 'away', label: 'Away' },
];

export interface MarketProps {
    eventMarkets: EventMarkets;
    kellyPath?: string;
}

const MoneyLinesMarket: React.FC<MarketProps> = ({ eventMarkets, kellyPath }) => {
    const groups = useMemo(
        () => groupOutcomeOdds(eventMarkets.money_lines ?? [], OUTCOMES),
        [eventMarkets.money_lines],
    );

    if (groups.length === 0) return null;

    return (
        <>
            {groups.map((group) => (
                <OutcomeMarketTable
                    key={`ml:${group.interval_kind}:${group.result_kind}`}
                    title="Moneyline"
                    group={group}
                    kellyPath={kellyPath}
                />
            ))}
        </>
    );
};

export default MoneyLinesMarket;
