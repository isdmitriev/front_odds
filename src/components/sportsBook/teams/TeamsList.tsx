import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import './TeamsList.css';
import type {Team} from "../../../common/TeamsResponse";
import { teamActions } from './teamActions';

/* ─────────────── row ─────────────── */

const TeamRow: React.FC<{ team: Team }> = ({ team }) => {
    const [open, setOpen] = useState(false);

    return (
        <div className={`tl-row${open ? ' tl-row--open' : ''}`}>
            <div className="tl-row__head">
                <span className="tl-row__name">{team.name}</span>
                <button
                    type="button"
                    className="tl-row__toggle"
                    aria-expanded={open}
                    aria-label={open ? 'Collapse actions' : 'Expand actions'}
                    onClick={() => setOpen((v) => !v)}
                >
                    <svg
                        className="tl-row__chevron"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <polyline points="6 9 12 15 18 9" />
                    </svg>
                </button>
            </div>

            {open && (
                <div className="tl-row__actions">
                    {teamActions.map((action) => (
                        <Link
                            key={action.label}
                            className="tl-row__action"
                            to={action.path(team.id)}
                        >
                            {action.label}
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
};

/* ─────────────── list ─────────────── */

export interface TeamsListProps {
    teams: Team[];
}

const TeamsList: React.FC<TeamsListProps> = ({ teams }) => {
    const [search, setSearch] = useState('');

    const visible = useMemo(() => {
        const needle = search.trim().toLowerCase();
        return teams
            .filter((t) => !needle || t.name.toLowerCase().includes(needle))
            .sort((a, b) => a.name.localeCompare(b.name));
    }, [teams, search]);

    return (
        <div className="tl">
            <div className="tl__panel">
                <input
                    className="tl__search"
                    type="search"
                    placeholder="Search team"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <span className="tl__count">
                    {visible.length.toLocaleString('en-US')}{' '}
                    {visible.length === 1 ? 'team' : 'teams'}
                </span>
            </div>

            {visible.length === 0 ? (
                <p className="tl__empty">No teams match this search.</p>
            ) : (
                <div className="tl__list">
                    {visible.map((team) => (
                        <TeamRow key={team.id} team={team} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default TeamsList;
