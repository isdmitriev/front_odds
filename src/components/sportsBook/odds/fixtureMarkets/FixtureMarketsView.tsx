import React from 'react';
import { useParams } from 'react-router-dom';
import './OutcomeMarketTable.css';
import type EventMarkets from '../fixturesMarkets';
import MoneyLinesMarket from './MoneyLinesMarket';
import LineMarket from './LineMarket';
import TiedMatchMarket from './TiedMatchMarket';
import WinCoinMarket from './WinCoinMarket';

const formatTime = (iso: string): string => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    });
};

export default function FixtureMarketsView() {
    const { fixture_id } = useParams<{ fixture_id: string }>();

    const rawData = localStorage.getItem('eventMarkets');
    const parsed = rawData ? JSON.parse(rawData) : null;

    /** В хранилище может лежать как массив, так и обёртка { markets: [...] }. */
    const list: EventMarkets[] = Array.isArray(parsed)
        ? parsed
        : parsed?.markets ?? [];

    const eventMarkets = list.find(
        (ev) => String(ev.fixture_id) === String(fixture_id),
    );

    if (!eventMarkets) {
        return (
            <p className="om__empty">
                Event not found. Open it from the events list.
            </p>
        );
    }

    const hasMarkets =
        (eventMarkets.money_lines?.length ?? 0) +
            (eventMarkets.totals?.length ?? 0) +
            (eventMarkets.team_totals_home?.length ?? 0) +
            (eventMarkets.team_totals_away?.length ?? 0) +
            (eventMarkets.tied_match_odds?.length ?? 0) +
            (eventMarkets.wincoin_odds?.length ?? 0) >
        0;

    return (
        <div className="om">
            <header className="om__header">
                <div className="om__meta">
                    <span className="om__tournament">{eventMarkets.tournament_name}</span>
                    <time className="om__time" dateTime={eventMarkets.start_time}>
                        {formatTime(eventMarkets.start_time)}
                    </time>
                </div>
                <h2 className="om__title">{eventMarkets.event_name}</h2>
            </header>

            {hasMarkets ? (
                <div className="om__body">
                    <MoneyLinesMarket eventMarkets={eventMarkets} />

                    <LineMarket
                        odds={eventMarkets.totals}
                        title="Total"
                        idPrefix="total"
                    />
                    <LineMarket
                        odds={eventMarkets.team_totals_home}
                        title="Team total · Home"
                        idPrefix="tt-home"
                    />
                    <LineMarket
                        odds={eventMarkets.team_totals_away}
                        title="Team total · Away"
                        idPrefix="tt-away"
                    />
                    <TiedMatchMarket eventMarkets={eventMarkets} />
                    <WinCoinMarket eventMarkets={eventMarkets} />
                </div>
            ) : (
                <p className="om__empty">No odds for this event yet.</p>
            )}
        </div>
    );
}
