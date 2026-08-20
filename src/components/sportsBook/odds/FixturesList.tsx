import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import './FixturesList.css';
import type EventMarkets from './fixturesMarkets';

/* ─────────────── helpers ─────────────── */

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

const ALL_TOURNAMENTS = '';

interface EventSummary {
    /** Сколько рынков внутри: тоталы считаем по уникальной линии. */
    markets: number;
    /** Сколько разных букмекеров прислали хоть что-то. */
    providers: number;
}

const summarize = (event: EventMarkets): EventSummary => {
    const marketKeys = new Set<string>();
    const providers = new Set<string>();

    for (const t of event.totals ?? []) {
        marketKeys.add(`total:${t.interval_kind}:${t.result_kind}:${t.line}`);
        providers.add(t.bet_provider);
    }
    for (const m of event.money_lines ?? []) {
        marketKeys.add(`ml:${m.interval_kind}:${m.result_kind}`);
        providers.add(m.bet_provider);
    }
    for (const t of event.tied_match_odds ?? []) {
        marketKeys.add(`tied:${t.interval_kind}:${t.result_kind}`);
        providers.add(t.bet_provider);
    }
    for (const w of event.wincoin_odds ?? []) {
        marketKeys.add(`toss:${w.interval_kind}:${w.result_kind}`);
        providers.add(w.bet_provider);
    }

    return { markets: marketKeys.size, providers: providers.size };
};

/* ─────────────── card ─────────────── */

const FixtureCard: React.FC<{ event: EventMarkets }> = ({ event }) => {
    const { markets, providers } = useMemo(() => summarize(event), [event]);

    return (
        <article className="fx-card">
            <div className="fx-card__top">
                <span className="fx-card__tournament">{event.tournament_name}</span>
                <time className="fx-card__time" dateTime={event.start_time}>
                    {formatTime(event.start_time)}
                </time>
            </div>

            <Link className="fx-card__event" to={`/markets/${event.fixture_id}`}>
                {event.event_name}
            </Link>

            <div className="fx-card__stats">
                <span className="fx-card__stat">
                    <strong>{markets}</strong> {markets === 1 ? 'market' : 'markets'}
                </span>
                <span className="fx-card__stat">
                    <strong>{providers}</strong> {providers === 1 ? 'book' : 'books'}
                </span>
            </div>
        </article>
    );
};

/* ─────────────── list ─────────────── */

export interface FixturesListProps {
    events: EventMarkets[];
}

const FixturesList: React.FC<FixturesListProps> = ({ events }) => {
    const [tournament, setTournament] = useState(ALL_TOURNAMENTS);
    const [search, setSearch] = useState('');

    const tournaments = useMemo(() => {
        const set = new Set<string>();
        for (const e of events) {
            if (e.tournament_name) set.add(e.tournament_name);
        }
        return Array.from(set).sort((a, b) => a.localeCompare(b));
    }, [events]);

    const visible = useMemo(() => {
        const needle = search.trim().toLowerCase();

        return events
            .filter((e) => {
                if (tournament && e.tournament_name !== tournament) return false;
                if (needle && !e.event_name.toLowerCase().includes(needle)) return false;
                return true;
            })
            .sort(
                (a, b) =>
                    new Date(a.start_time).getTime() - new Date(b.start_time).getTime() ||
                    a.event_name.localeCompare(b.event_name),
            );
    }, [events, tournament, search]);

    return (
        <div className="fx">
            <div className="fx__filters">
                <input
                    className="fx__search"
                    type="search"
                    placeholder="Search event"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select
                    className="fx__select"
                    value={tournament}
                    onChange={(e) => setTournament(e.target.value)}
                    aria-label="Tournament"
                >
                    <option value={ALL_TOURNAMENTS}>All tournaments</option>
                    {tournaments.map((name) => (
                        <option key={name} value={name}>
                            {name}
                        </option>
                    ))}
                </select>

                <span className="fx__count">
                    {visible.length.toLocaleString('en-US')}{' '}
                    {visible.length === 1 ? 'event' : 'events'}
                </span>
            </div>

            {visible.length === 0 ? (
                <p className="fx__empty">No events match these filters.</p>
            ) : (
                <div className="fx__grid">
                    {visible.map((event) => (
                        <FixtureCard key={event.fixture_id} event={event} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default FixturesList;
