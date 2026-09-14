import React, {useMemo, useState} from 'react';
import {Link} from 'react-router-dom';
import './ValueBets.css';
import type {EventOddEV} from './valueOdds';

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

/** ev и true_prob приходят долей: 0.043 → 4.3% */
const toPercent = (value: number, digits = 1): string =>
    `${(value * 100).toFixed(digits)}%`;

const EV_STEPS = [0, 0.01, 0.02, 0.03, 0.05, 0.1];

/* ─────────────── card ─────────────── */

const ValueBetCard: React.FC<{ bet: EventOddEV }> = ({bet}) => (
    <article className="vb-card">
        <div className="vb-card__top">
            <span className="vb-card__provider">{bet.provider}</span>
            <span className={`vb-card__ev${bet.ev > 0 ? '' : ' vb-card__ev--flat'}`}>
                {bet.ev > 0 ? '+' : ''}
                {toPercent(bet.ev)}
            </span>
        </div>

        <h3 className="vb-card__event">{bet.event_name}</h3>
        <time className="vb-card__time" dateTime={bet.start_time}>
            {formatTime(bet.start_time)}
        </time>

        <div className="vb-card__market">
            <span className="vb-card__selection">{bet.selection_kind}</span>
            <span className="vb-card__kinds">
                {bet.market_kind} · {bet.interval_kind} · {bet.result_kind}
            </span>
            {bet.player && <span className="vb-card__player">{bet.player}</span>}
        </div>

        <dl className="vb-card__stats">
            <div className="vb-card__stat">
                <dt>Price</dt>
                <dd>{bet.price_other.toFixed(2)}</dd>
            </div>
            <div className="vb-card__stat">
                <dt>True prob (1xBet)</dt>
                <dd>{toPercent(bet.true_prob_1xbet)}</dd>
            </div>
        </dl>

        <div className="vb-card__actions">
            <Link
                className="vb-card__calc"
                to={`/calculators/kelly/${bet.price_other}/${bet.true_prob_1xbet}/${bet.fixture_id}/${bet.outcome_id}/${bet.provider}`}
            >
                Kelly
            </Link>
            <Link
                className="vb-card__calc"
                to={`/betform/${bet.fixture_id}/${bet.outcome_id}/${bet.provider}/${bet.price_other}/${bet.ev}`}
            >
                Bet
            </Link>
        </div>
    </article>
);

/* ─────────────── list ─────────────── */

export interface ValueBetsProps {
    odds: EventOddEV[];
}

const ValueBets: React.FC<ValueBetsProps> = ({odds}) => {
    const [minEv, setMinEv] = useState(0);
    const [descending, setDescending] = useState(true);

    const visible = useMemo(() => {
        const factor = descending ? -1 : 1;
        return odds
            .filter((bet) => bet.ev >= minEv)
            .sort((a, b) => factor * (a.ev - b.ev));
    }, [odds, minEv, descending]);

    return (
        <div className="vb">
            <div className="vb__filters">
                <span className="vb__label">Min EV</span>
                <div className="vb__steps">
                    {EV_STEPS.map((step) => (
                        <button
                            key={step}
                            type="button"
                            className={`vb__step${minEv === step ? ' vb__step--active' : ''}`}
                            aria-pressed={minEv === step}
                            onClick={() => setMinEv(step)}
                        >
                            {step === 0 ? 'All' : `≥ ${toPercent(step, 0)}`}
                        </button>
                    ))}
                </div>

                <button
                    type="button"
                    className="vb__sort"
                    onClick={() => setDescending((d) => !d)}
                >
                    EV {descending ? 'high → low' : 'low → high'}
                </button>

                <span className="vb__count">
                    {visible.length.toLocaleString('en-US')} of{' '}
                    {odds.length.toLocaleString('en-US')}
                </span>
            </div>

            {visible.length === 0 ? (
                <p className="vb__empty">No value bets above this threshold.</p>
            ) : (
                <div className="vb__grid">
                    {visible.map((bet) => (
                        <ValueBetCard
                            key={`${bet.fixture_id}:${bet.provider}:${bet.market_kind}:${bet.interval_kind}:${bet.result_kind}:${bet.selection_kind}:${bet.outcome_id}`}
                            bet={bet}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default ValueBets;
