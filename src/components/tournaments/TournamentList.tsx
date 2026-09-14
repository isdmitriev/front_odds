import React, { useMemo, useState } from 'react';
import './TournamentList.css';
import {Link} from 'react-router-dom';

export interface Tournament {
    tournament_id: number;
    tournament_name: string;
    category_name: string;
    future_fixtures: number;
    upcoming_fixtures: number;
    live_fixtures: number;
}

export interface TournamentsList {
    all_tournaments: Tournament[];
}

const ALL_CATEGORIES = 'all';

const TournamentList: React.FC<TournamentsList> = ({all_tournaments}) => {
    const [category, setCategory] = useState<string>(ALL_CATEGORIES);

    /** Countries present in the feed, alphabetical. */
    const categories = useMemo(() => {
        const unique = new Set(
            all_tournaments.map((t) => t.category_name).filter(Boolean),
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
                a.category_name.localeCompare(b.category_name) ||
                a.tournament_name.localeCompare(b.tournament_name),
        );
    }, [all_tournaments, category]);

    return (
        <div className="tournament-list">
            <div className="tournament-filter">
                <label className="tournament-filter__label" htmlFor="tournament-country">
                    Country
                </label>
                <select
                    id="tournament-country"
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
                visible.map((tournament) => (
                    <div className="tournament-row" key={tournament.tournament_id}>
                        <div className="tournament-row__main">
                            <span className="tournament-row__category">{tournament.category_name}</span>
                            <span className="tournament-row__name">{tournament.tournament_name}</span>
                        </div>

                        <div className="tournament-row__badges">
                            {tournament.live_fixtures > 0 && (
                                <span className="badge badge--live">{tournament.live_fixtures} live</span>
                            )}
                            {tournament.upcoming_fixtures > 0 && (
                                <span className="badge">{tournament.upcoming_fixtures} upcoming</span>
                            )}
                            {tournament.future_fixtures > 0 && (
                                <span className="badge">{tournament.future_fixtures} future</span>
                            )}
                        </div>
                        <Link className="tournament-row__link" to={`/tournament/events/${tournament.tournament_id}`}>View
                            events</Link>


                    </div>
                ))
            )}
        </div>
    );
};

export default TournamentList;
