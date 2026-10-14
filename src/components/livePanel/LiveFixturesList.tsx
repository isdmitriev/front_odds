import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import './LiveFixturesList.css';
import type { Fixture } from './LiveFixtures';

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

/* ─────────────── card ─────────────── */

const LiveFixtureCard: React.FC<{ fixture: Fixture }> = observer(({ fixture }) => (
    <article className="lfx-card">
        <div className="lfx-card__top">
            <span className="lfx-card__tournament">{fixture.tournament_name}</span>
            <time className="lfx-card__time" dateTime={fixture.start_time}>
                {formatTime(fixture.start_time)}
            </time>
        </div>

        <span className="lfx-card__name">{fixture.fixture_name}</span>

        <div className="lfx-card__matchup">
            <span className="lfx-card__participant">{fixture.home_team}</span>
            <span className="lfx-card__vs">vs</span>
            <span className="lfx-card__participant">{fixture.away_team}</span>
        </div>

        <div className="lfx-card__bottom">
            <span className="lfx-card__status">{fixture.status}</span>
            <Link className="lfx-card__link" to={`/odds/live-event-odds/${fixture.fixture_id}`}>
                View odds
            </Link>
        </div>
    </article>
));

/* ─────────────── list ─────────────── */

export interface LiveFixturesListProps {
    fixtures: Fixture[];
}

const LiveFixturesList: React.FC<LiveFixturesListProps> = observer(({ fixtures }) => {
    const [tournament, setTournament] = useState(ALL_TOURNAMENTS);
    const [search, setSearch] = useState('');

    const tournaments = useMemo(() => {
        const set = new Set<string>();
        for (const f of fixtures) {
            if (f.tournament_name) set.add(f.tournament_name);
        }
        return Array.from(set).sort((a, b) => a.localeCompare(b));
    }, [fixtures]);

    const visible = useMemo(() => {
        const needle = search.trim().toLowerCase();

        return fixtures
            .filter((f) => {
                if (tournament && f.tournament_name !== tournament) return false;
                if (
                    needle &&
                    !f.home_team.toLowerCase().includes(needle) &&
                    !f.away_team.toLowerCase().includes(needle) &&
                    !f.fixture_name.toLowerCase().includes(needle)
                ) {
                    return false;
                }
                return true;
            })
            .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());
    }, [fixtures, tournament, search]);

    return (
        <div className="lfx">
            <div className="lfx__panel">
                <input
                    className="lfx__search"
                    type="search"
                    placeholder="Search event"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select
                    className="lfx__select"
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

                <span className="lfx__count">
                    {visible.length.toLocaleString('en-US')}{' '}
                    {visible.length === 1 ? 'live event' : 'live events'}
                </span>
            </div>

            {visible.length === 0 ? (
                <p className="lfx__empty">No live events match these filters.</p>
            ) : (
                <div className="lfx__grid">
                    {visible.map((fixture) => (
                        <LiveFixtureCard key={fixture.id} fixture={fixture} />
                    ))}
                </div>
            )}
        </div>
    );
});

export default LiveFixturesList;
