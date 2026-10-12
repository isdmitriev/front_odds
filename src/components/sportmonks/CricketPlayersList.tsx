import React, {useMemo, useState} from 'react';
import './CricketPlayersList.css';
import {Link} from 'react-router-dom';
import {Player, TeamWithSquad} from '../../common/sportmonks/CricketTeamsResponse';

export interface CricketPlayersListProps {
    team: TeamWithSquad | null;
}

const ALL_POSITIONS = 'all';

const initials = (name: string) =>
    name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase();

const playerAge = (dateofbirth: string | null) => {
    if (!dateofbirth) return null;
    const born = new Date(dateofbirth);
    if (Number.isNaN(born.getTime())) return null;
    const now = new Date();
    let age = now.getFullYear() - born.getFullYear();
    const m = now.getMonth() - born.getMonth();
    if (m < 0 || (m === 0 && now.getDate() < born.getDate())) age--;
    return age;
};

const formatStyle = (value: string | null) => (value ? value.replace(/-/g, ' ') : null);

const Photo: React.FC<{ src: string | null; name: string; className: string }> = ({src, name, className}) => {
    const [failed, setFailed] = useState(false);

    if (!src || failed) {
        return <span className={`${className} ${className}--fallback`}>{initials(name) || '?'}</span>;
    }
    return <img className={className} src={src} alt={name} loading="lazy" onError={() => setFailed(true)}/>;
};

const PlayerCard: React.FC<{ player: Player }> = ({player}) => {
    const name = player.fullname ?? 'Unknown player';
    const age = playerAge(player.dateofbirth);
    const batting = formatStyle(player.battingstyle);
    const bowling = formatStyle(player.bowlingstyle);

    return (
        <div className="player-card">
            <Photo src={player.image_path} name={name} className="player-card__photo"/>

            <div className="player-card__body">
                {player.position?.name && (
                    <span className="player-card__position">{player.position.name}</span>
                )}
                <span className="player-card__name" title={name}>{name}</span>
                {age !== null && <span className="player-card__age">{age} y.o.</span>}
            </div>

            {(batting || bowling) && (
                <dl className="player-card__stats">
                    {batting && (
                        <div className="player-card__stat">
                            <dt>Bat</dt>
                            <dd>{batting}</dd>
                        </div>
                    )}
                    {bowling && (
                        <div className="player-card__stat">
                            <dt>Bowl</dt>
                            <dd>{bowling}</dd>
                        </div>
                    )}
                </dl>
            )}
        </div>
    );
};

const CricketPlayersList: React.FC<CricketPlayersListProps> = ({team}) => {
    const [query, setQuery] = useState<string>('');
    const [position, setPosition] = useState<string>(ALL_POSITIONS);
    const squad = useMemo(() => team?.squad ?? [], [team]);

    /** Positions present in the squad, alphabetical. */
    const positions = useMemo(() => {
        const unique = new Set(
            squad.map((p) => p.position?.name).filter((n): n is string => Boolean(n)),
        );
        return Array.from(unique).sort((a, b) => a.localeCompare(b));
    }, [squad]);

    /** Filtered by name and position, sorted by position, then by name. */
    const visible = useMemo(() => {
        const q = query.trim().toLowerCase();
        return squad
            .filter((p) => !q || (p.fullname ?? '').toLowerCase().includes(q))
            .filter((p) => position === ALL_POSITIONS || p.position?.name === position)
            .sort(
                (a, b) =>
                    (a.position?.name ?? '').localeCompare(b.position?.name ?? '') ||
                    (a.fullname ?? '').localeCompare(b.fullname ?? ''),
            );
    }, [squad, query, position]);

    return (
        <div className="squad">
            <div className="squad-header">
                <Link className="squad-header__back" to="/cricket/teams">← All teams</Link>
                {team ? (
                    <div className="squad-header__team">
                        <Photo src={team.image_path} name={team.code ?? team.name} className="squad-header__logo"/>
                        <div className="squad-header__titles">
                            {team.code && <span className="squad-header__code">{team.code}</span>}
                            <h2 className="squad-header__name">{team.name}</h2>
                        </div>
                    </div>
                ) : (
                    <p className="squad-empty">Loading squad…</p>
                )}
            </div>

            {team && (
                <>
                    <div className="squad-filter">
                        <input
                            type="search"
                            className="squad-filter__search"
                            placeholder="Search player…"
                            aria-label="Search player by name"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                        />
                        {positions.length > 1 && (
                            <select
                                className="squad-filter__select"
                                aria-label="Filter by position"
                                value={position}
                                onChange={(e) => setPosition(e.target.value)}
                            >
                                <option value={ALL_POSITIONS}>All positions</option>
                                {positions.map((name) => (
                                    <option key={name} value={name}>{name}</option>
                                ))}
                            </select>
                        )}
                        <span className="squad-filter__count">
                            {visible.length} {visible.length === 1 ? 'player' : 'players'}
                        </span>
                    </div>

                    {visible.length === 0 ? (
                        <p className="squad-empty">
                            {squad.length === 0 ? 'No players in this squad.' : 'No players match the filter.'}
                        </p>
                    ) : (
                        <div className="squad-grid">
                            {visible.map((player) => (
                                <PlayerCard player={player} key={player.id}/>
                            ))}
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default CricketPlayersList;
