import React, { useMemo, useState } from 'react';
import './UserBetsList.css';
import {UserBets} from "../../../common/UserBetsResponse";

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

const ALL = '';
const VALUE_ALL = 'all';
const VALUE_ONLY = 'value';
const VALUE_NONE = 'regular';

/** Уникальные непустые значения поля, отсортированные по алфавиту. */
const collectValues = (rows: UserBets[], key: keyof UserBets): string[] => {
    const set = new Set<string>();
    for (const row of rows) {
        const value = row[key];
        if (typeof value === 'string' && value) set.add(value);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
};

/* ─────────────── card ─────────────── */

const UserBetCard: React.FC<{ bet: UserBets }> = ({ bet }) => (
    <article className="ubl-card">
        <div className="ubl-card__top">
            <span className="ubl-card__tournament">{bet.tournament_name}</span>
            <span className={`ubl-card__status ubl-card__status--${bet.status.toLowerCase()}`}>
                {bet.status}
            </span>
        </div>

        <h3 className="ubl-card__event">{bet.event}</h3>

        {bet.player && <span className="ubl-card__player">{bet.player}</span>}

        <div className="ubl-card__market">
            <span className="ubl-card__selection">
                {bet.selection_kind}
                {bet.line !== 0 && <span className="ubl-card__line"> {bet.line}</span>}
            </span>
            <span className="ubl-card__config">{bet.bet_config}</span>
        </div>

        <div className="ubl-card__stats">
            <div className="ubl-card__stat">
                <span className="ubl-card__stat-label">Price</span>
                <span className="ubl-card__stat-value ubl-card__stat-value--accent">
                    {bet.price.toFixed(2)}
                </span>
            </div>
            <div className="ubl-card__stat">
                <span className="ubl-card__stat-label">Stake</span>
                <span className="ubl-card__stat-value">{bet.bet_sum.toFixed(2)}</span>
            </div>
            <div className="ubl-card__stat">
                <span className="ubl-card__stat-label">EV</span>
                <span className="ubl-card__stat-value">
                    {bet.ev != null ? bet.ev.toFixed(2) : '—'}
                </span>
            </div>
        </div>

        <div className="ubl-card__meta">
            <span className="ubl-card__provider">{bet.bet_provider}</span>
            <span className="ubl-card__type">{bet.bet_type}</span>
            {bet.is_value_bet && <span className="ubl-card__tag">Value</span>}
        </div>

        <div className="ubl-card__dates">
            <span className="ubl-card__date">
                <span className="ubl-card__date-label">Placed</span>
                <time dateTime={bet.date}>{formatTime(bet.date)}</time>
            </span>
            <span className="ubl-card__date">
                <span className="ubl-card__date-label">Starts</span>
                <time dateTime={bet.event_start_date}>{formatTime(bet.event_start_date)}</time>
            </span>
        </div>
    </article>
);

/* ─────────────── list ─────────────── */

export interface UserBetsListProps {
    bets: UserBets[];
}

const UserBetsList: React.FC<UserBetsListProps> = ({ bets }) => {
    const [status, setStatus] = useState(ALL);
    const [tournament, setTournament] = useState(ALL);
    const [provider, setProvider] = useState(ALL);
    const [valueBet, setValueBet] = useState(VALUE_ALL);

    const statuses = useMemo(() => collectValues(bets, 'status'), [bets]);
    const tournaments = useMemo(() => collectValues(bets, 'tournament_name'), [bets]);
    const providers = useMemo(() => collectValues(bets, 'bet_provider'), [bets]);

    const visible = useMemo(
        () =>
            bets
                .filter((row) => {
                    if (status && row.status !== status) return false;
                    if (tournament && row.tournament_name !== tournament) return false;
                    if (provider && row.bet_provider !== provider) return false;
                    if (valueBet === VALUE_ONLY && !row.is_value_bet) return false;
                    if (valueBet === VALUE_NONE && row.is_value_bet) return false;
                    return true;
                })
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
        [bets, status, tournament, provider, valueBet],
    );

    return (
        <div className="ubl">
            <div className="ubl__panel">
                <select
                    className="ubl__select"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    aria-label="Status"
                >
                    <option value={ALL}>All statuses</option>
                    {statuses.map((s) => (
                        <option key={s} value={s}>
                            {s}
                        </option>
                    ))}
                </select>

                <select
                    className="ubl__select"
                    value={tournament}
                    onChange={(e) => setTournament(e.target.value)}
                    aria-label="Tournament"
                >
                    <option value={ALL}>All tournaments</option>
                    {tournaments.map((t) => (
                        <option key={t} value={t}>
                            {t}
                        </option>
                    ))}
                </select>

                <select
                    className="ubl__select"
                    value={provider}
                    onChange={(e) => setProvider(e.target.value)}
                    aria-label="Bet provider"
                >
                    <option value={ALL}>All providers</option>
                    {providers.map((p) => (
                        <option key={p} value={p}>
                            {p}
                        </option>
                    ))}
                </select>

                <select
                    className="ubl__select"
                    value={valueBet}
                    onChange={(e) => setValueBet(e.target.value)}
                    aria-label="Value bet"
                >
                    <option value={VALUE_ALL}>All bets</option>
                    <option value={VALUE_ONLY}>Value bets only</option>
                    <option value={VALUE_NONE}>Regular bets only</option>
                </select>

                <span className="ubl__count">
                    {visible.length.toLocaleString('en-US')} {visible.length === 1 ? 'bet' : 'bets'}
                </span>
            </div>

            {visible.length === 0 ? (
                <p className="ubl__empty">No bets match these filters.</p>
            ) : (
                <div className="ubl__grid">
                    {visible.map((bet) => (
                        <UserBetCard key={bet.bet_id} bet={bet} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default UserBetsList;
