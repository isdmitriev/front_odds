import React, { useMemo } from 'react';
import OutcomeMarketTable, {
    groupOutcomeOdds,
    OutcomeDef,
} from './OutcomeMarketTable';
import type EventMarkets from '../fixturesMarkets';
import type { MarketProps } from './MoneyLinesMarket';

const OUTCOMES: OutcomeDef[] = [
    { key: 'home', label: 'Home' },
    { key: 'away', label: 'Away' },
];

const WinCoinMarket: React.FC<MarketProps> = ({ eventMarkets, kellyPath }) => {
    const groups = useMemo(
        () => groupOutcomeOdds(eventMarkets.wincoin_odds ?? [], OUTCOMES),
        [eventMarkets.wincoin_odds],
    );

    if (groups.length === 0) return null;

    return (
        <>
            {groups.map((group) => (
                <OutcomeMarketTable
                    key={`toss:${group.interval_kind}:${group.result_kind}`}
                    title="Toss winner"
                    group={group}
                    kellyPath={kellyPath}
                />
            ))}
        </>
    );
};

export default WinCoinMarket;
