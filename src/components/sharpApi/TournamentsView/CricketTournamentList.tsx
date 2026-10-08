import React, { useMemo, useState } from 'react';
import './CricketTournamentList.css';
import {Link} from 'react-router-dom';
import CricketTournamentsResponse from './cricket_tournament_model';

const ALL_CATEGORIES = 'all';

const CricketTournamentList: React.FC<CricketTournamentsResponse> = ({all_tournaments}) => {
    const [category, setCategory] = useState<string>(ALL_CATEGORIES);

    /** Countries present in the feed, alphabetical. */
    const categories = useMemo(() => {
        const unique = new Set(
            all_tournaments
                .map((t) => t.category_name)
                .filter((c): c is string => Boolean(c)),
        );
        return Array.from(unique).sort((a, b) => a.localeCompare(b));
    }, [all_tournaments]);

    /** Sorted by country, then by tournament name. */
    const visible = useMemo(() => {
        const filtered =
            category === ALL_CATEGORIES
                ? all_tournaments
                : all_tournaments.filter((t) => t.category_name === category);

        return [...filtered].sort(
            (a, b) =>
                (a.category_name ?? '').localeCompare(b.category_name ?? '') ||
                a.tournament_name.localeCompare(b.tournament_name),
        );
    }, [all_tournaments, category]);

    return (
        <div className="tournament-list">
            <div className="tournament-filter">
                <label className="tournament-filter__label" htmlFor="cricket-tournament-country">
                    Country
                </label>
                <select
                    id="cricket-tournament-country"
                    className="tournament-filter__select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                >
                    <option value={ALL_CATEGORIES}>All countries</option>
                    {categories.map((name) => (
                        <option key={name} value={name}>
                            {name}
                        </option>
                    ))}
                </select>
                <span className="tournament-filter__count">
                    {visible.length} {visible.length === 1 ? 'tournament' : 'tournaments'}
                </span>
            </div>

            {visible.length === 0 ? (
                <p className="tournament-empty">No tournaments to show.</p>
            ) : (
                visible.map((tournament) => {
                    const live = tournament.live_fixtures ?? 0;
                    const future = tournament.future_fixtures ?? 0;
                    const events = tournament.events_count ?? 0;

                    return (
                        <div className="tournament-row" key={tournament.id}>
                            <div className="tournament-row__main">
                                {tournament.category_name && (
                                    <span className="tournament-row__category">{tournament.category_name}</span>
                                )}
                                <span className="tournament-row__name">{tournament.tournament_name}</span>
                            </div>

                            <div className="tournament-row__badges">
                                {live > 0 && (
                                    <span className="badge badge--live">{live} live</span>
                                )}
                                {events > 0 && (
                                    <span className="badge">{events} {events === 1 ? 'event' : 'events'}</span>
                                )}
                                {future > 0 && (
                                    <span className="badge">{future} future</span>
                                )}
                            </div>
                            <Link
                                className="tournament-row__link"
                                to={`/tournament/events/${encodeURIComponent(tournament.tournament_name)}`}
                            >
                                View events
                            </Link>
                        </div>
                    );
                })
            )}
        </div>
    );
};

export default CricketTournamentList;
