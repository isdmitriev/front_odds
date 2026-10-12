import React, {useMemo, useState} from 'react';
import './CricketTeamsList.css';
import {Link} from 'react-router-dom';
import {TeamWithSquad} from '../../common/sportmonks/CricketTeamsResponse';

export interface CricketTeamsListProps {
    teams: TeamWithSquad[];
    loading?: boolean;
}

/** Fallback for teams without a logo: code, or initials from the name. */
const teamInitials = (team: TeamWithSquad) => {
    if (team.code) return team.code.slice(0, 3).toUpperCase();
    return team.name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase();
};

const TeamLogo: React.FC<{ team: TeamWithSquad }> = ({team}) => {
    const [failed, setFailed] = useState(false);

    if (!team.image_path || failed) {
        return <span className="team-row__logo team-row__logo--fallback">{teamInitials(team)}</span>;
    }
    return (
        <img
            className="team-row__logo"
            src={team.image_path}
            alt={team.name}
            loading="lazy"
            onError={() => setFailed(true)}
        />
    );
};

const CricketTeamsList: React.FC<CricketTeamsListProps> = ({teams, loading = false}) => {
    const [query, setQuery] = useState<string>('');

    /** Filtered by name or code, sorted alphabetically. */
    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        const filtered = q
            ? teams.filter(
                (t) =>
                    t.name.toLowerCase().includes(q) ||
                    (t.code ?? '').toLowerCase().includes(q),
            )
            : teams;
        return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
    }, [teams, query]);

    return (
        <div className="team-list">
            <div className="team-filter">
                <input
                    type="search"
                    className="team-filter__search"
                    placeholder="Search team…"
                    aria-label="Search team by name"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
                <span className="team-filter__count">
                    {visible.length} {visible.length === 1 ? 'team' : 'teams'}
                </span>
            </div>

            {loading ? (
                <p className="team-empty">Loading teams…</p>
            ) : visible.length === 0 ? (
                <p className="team-empty">
                    {query ? `No teams match “${query}”.` : 'No teams to show.'}
                </p>
            ) : (
                visible.map((team) => {
                    const players = team.squad?.length ?? 0;

                    return (
                        <div className="team-row" key={team.id}>
                            <TeamLogo team={team}/>

                            <div className="team-row__main">
                                {team.code && (
                                    <span className="team-row__code">{team.code}</span>
                                )}
                                <span className="team-row__name">{team.name}</span>
                            </div>

                            <div className="team-row__badges">
                                <span className="badge">
                                    {players} {players === 1 ? 'player' : 'players'}
                                </span>
                            </div>

                            <Link
                                className={`team-row__link${players === 0 ? ' is-disabled' : ''}`}
                                to={`/cricket/teams/${team.id}/players`}
                                state={{team}}
                                aria-disabled={players === 0}
                            >
                                View players
                            </Link>
                        </div>
                    );
                })
            )}
        </div>
    );
};

export default CricketTeamsList;
