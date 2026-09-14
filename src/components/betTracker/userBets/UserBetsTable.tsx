import React, { useMemo, useState } from 'react';
import './UserBetsTable.css';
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

/* ─────────────── table ─────────────── */

export interface UserBetsTableProps {
    bets: UserBets[];
}

const UserBetsTable: React.FC<UserBetsTableProps> = ({ bets }) => {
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
        <div className="ub">
            <div className="ub__filters">
                <select
                    className="ub__select"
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
                    className="ub__select"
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
                    className="ub__select"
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
                    className="ub__select"
                    value={valueBet}
                    onChange={(e) => setValueBet(e.target.value)}
                    aria-label="Value bet"
                >
                    <option value={VALUE_ALL}>All bets</option>
                    <option value={VALUE_ONLY}>Value bets only</option>
                    <option value={VALUE_NONE}>Regular bets only</option>
                </select>

                <span className="ub__count">
                    {visible.length.toLocaleString('en-US')} {visible.length === 1 ? 'bet' : 'bets'}
                </span>
            </div>

            {visible.length === 0 ? (
                <p className="ub__empty">No bets match these filters.</p>
            ) : (
                <div className="ub__scroll">
                    <table className="ub-table">
                        <thead>
                            <tr>
                                <th className="ub-th ub-th--event">Event</th>
                                <th className="ub-th">Tournament</th>
                                <th className="ub-th">Selection</th>
                                <th className="ub-th">Market</th>
                                <th className="ub-th ub-th--num">Line</th>
                                <th className="ub-th">Player</th>
                                <th className="ub-th ub-th--num">Price</th>
                                <th className="ub-th ub-th--num">Stake</th>
                                <th className="ub-th ub-th--num">EV</th>
                                <th className="ub-th">Type</th>
                                <th className="ub-th">Provider</th>
                                <th className="ub-th">Status</th>
                                <th className="ub-th">Placed</th>
                                <th className="ub-th">Starts</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visible.map((bet) => (
                                <tr className="ub-tr" key={bet.bet_id}>
                                    <td className="ub-td ub-td--event">
                                        {bet.event}
                                        {bet.is_value_bet && (
                                            <span className="ub-tag">Value</span>
                                        )}
                                    </td>
                                    <td className="ub-td ub-td--muted">{bet.tournament_name}</td>
                                    <td className="ub-td">{bet.selection_kind}</td>
                                    <td className="ub-td ub-td--muted">{bet.bet_config}</td>
                                    <td className="ub-td ub-td--num">
                                        {bet.line !== 0 ? bet.line : '—'}
                                    </td>
                                    <td className="ub-td ub-td--muted">{bet.player ?? '—'}</td>
                                    <td className="ub-td ub-td--num ub-td--price">
                                        {bet.price.toFixed(2)}
                                    </td>
                                    <td className="ub-td ub-td--num">{bet.bet_sum.toFixed(2)}</td>
                                    <td className="ub-td ub-td--num">
                                        {bet.ev != null ? bet.ev.toFixed(2) : '—'}
                                    </td>
                                    <td className="ub-td ub-td--muted">{bet.bet_type}</td>
                                    <td className="ub-td ub-td--muted">{bet.bet_provider}</td>
                                    <td className="ub-td">
                                        <span
                                            className={`ub-status ub-status--${bet.status.toLowerCase()}`}
                                        >
                                            {bet.status}
                                        </span>
                                    </td>
                                    <td className="ub-td ub-td--num ub-td--muted">
                                        {formatTime(bet.date)}
                                    </td>
                                    <td className="ub-td ub-td--num ub-td--muted">
                                        {formatTime(bet.event_start_date)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default UserBetsTable;
