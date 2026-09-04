import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import './FixturesList.css';
import type {Fixture} from "../../../../common/FixturesResponse";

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

const FixtureCard: React.FC<{ fixture: Fixture }> = ({ fixture }) => (
    <article className="fl-card">
        <div className="fl-card__top">
            <span className="fl-card__tournament">{fixture.tournamentName}</span>
            <time className="fl-card__time" dateTime={fixture.startTime}>
                {formatTime(fixture.startTime)}
            </time>
        </div>

        <span className="fl-card__category">{fixture.categoryName}</span>

        <div className="fl-card__matchup">
            <span className="fl-card__participant">{fixture.participant1Name}</span>
            <span className="fl-card__vs">vs</span>
            <span className="fl-card__participant">{fixture.participant2Name}</span>
        </div>

        <div className="fl-card__bottom">
            <span className="fl-card__status">{fixture.statusName}</span>
            <Link className="fl-card__link" to={`/odds/event-odds/${fixture.fixtureId}`}>
                View odds
            </Link>
        </div>
    </article>
);

/* ─────────────── list ─────────────── */

export interface FixturesListProps {
    fixtures: Fixture[];
}

const FixturesList: React.FC<FixturesListProps> = ({ fixtures }) => {
    const [tournament, setTournament] = useState(ALL_TOURNAMENTS);
    const [search, setSearch] = useState('');

    const tournaments = useMemo(() => {
        const set = new Set<string>();
        for (const f of fixtures) {
            if (f.tournamentName) set.add(f.tournamentName);
        }
        return Array.from(set).sort((a, b) => a.localeCompare(b));
    }, [fixtures]);

    const visible = useMemo(() => {
        const needle = search.trim().toLowerCase();

        return fixtures
            .filter((f) => {
                if (tournament && f.tournamentName !== tournament) return false;
                if (
                    needle &&
                    !f.participant1Name.toLowerCase().includes(needle) &&
                    !f.participant2Name.toLowerCase().includes(needle)
                ) {
                    return false;
                }
                return true;
            })
            .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
    }, [fixtures, tournament, search]);

    return (
        <div className="fl">
            <div className="fl__panel">
                <input
                    className="fl__search"
                    type="search"
                    placeholder="Search participant"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <select
                    className="fl__select"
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

                <span className="fl__count">
                    {visible.length.toLocaleString('en-US')}{' '}
                    {visible.length === 1 ? 'fixture' : 'fixtures'}
                </span>
            </div>

            {visible.length === 0 ? (
                <p className="fl__empty">No fixtures match these filters.</p>
            ) : (
                <div className="fl__grid">
                    {visible.map((fixture) => (
                        <FixtureCard key={fixture.fixtureId} fixture={fixture} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default FixturesList;
