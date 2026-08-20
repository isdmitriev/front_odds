import React, { useMemo } from 'react';
import OutcomeMarketTable, {
    groupOutcomeOdds,
    OutcomeDef,
} from './OutcomeMarketTable';
import type EventMarkets from '../fixturesMarkets';
import type { MarketProps } from './MoneyLinesMarket';

const OUTCOMES: OutcomeDef[] = [
    { key: 'yes', label: 'Yes' },
    { key: 'no', label: 'No' },
];

const TiedMatchMarket: React.FC<MarketProps> = ({ eventMarkets, kellyPath }) => {
    const groups = useMemo(
        () => groupOutcomeOdds(eventMarkets.tied_match_odds ?? [], OUTCOMES),
        [eventMarkets.tied_match_odds],
    );

    if (groups.length === 0) return null;

    return (
        <>
            {groups.map((group) => (
                <OutcomeMarketTable
                    key={`tied:${group.interval_kind}:${group.result_kind}`}
                    title="Tied match"
                    group={group}
                    kellyPath={kellyPath}
                />
            ))}
        </>
    );
};

export default TiedMatchMarket;
