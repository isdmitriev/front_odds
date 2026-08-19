import React from 'react';
import './ParlayBets.css';
import type { EventOddEV } from '../valueBets/valueOdds';
import type ParlayBetResponse from './ParlayBet';

/* ─────────────── helpers ─────────────── */

const toPercent = (value: number, digits = 1): string =>
    `${(value * 100).toFixed(digits)}%`;

/** Коэффициент экспресса — произведение цен по плечам. */
const parlayPrice = (legs: EventOddEV[]): number =>
    legs.reduce((acc, leg) => acc * leg.price_other, 1);

/** Подпись рынка: интервал · результат · тип. */
const legMarket = (leg: EventOddEV): string =>
    [leg.interval_kind, leg.result_kind, leg.market_kind]
        .filter(Boolean)
        .join(' · ');

/** Стабильный ключ: у экспресса нет своего id. */
const legKey = (leg: EventOddEV): string =>
    [
        leg.fixture_id,
        leg.provider,
        leg.market_kind,
        leg.interval_kind,
        leg.result_kind,
        leg.selection_kind,
        leg.outcome_id,
    ].join(':');

interface Parlaybet {
    legs_number: number;
    parlay_ev: number;
    parlay_odds: EventOddEV[];
}

/* ─────────────── card ─────────────── */

const ParlayCard: React.FC<{ parlay: Parlaybet }> = ({ parlay }) => {
    const legs = parlay.parlay_odds ?? [];
    const count = parlay.legs_number ?? legs.length;

    return (
        <article className="pl-card">
            <header className="pl-card__header">
                <h3 className="pl-card__title">
                    Parlay
                    <span className="pl-card__legs">
                        {count} {count === 1 ? 'leg' : 'legs'}
                    </span>
                </h3>

                <div className="pl-card__totals">
                    <span className="pl-card__ev">
                        {parlay.parlay_ev > 0 ? '+' : ''}
                        {toPercent(parlay.parlay_ev)} EV
                    </span>
                    <span className="pl-card__price">{parlayPrice(legs).toFixed(2)}</span>
                </div>
            </header>

            <ul className="pl-card__legs-list">
                {legs.map((leg) => (
                    <li className="pl-leg" key={legKey(leg)}>
                        <div className="pl-leg__main">
                            <span className="pl-leg__title">{leg.event_name}</span>
                            <span className="pl-leg__selection">{leg.selection_kind}</span>
                            <span className="pl-leg__market">{legMarket(leg)}</span>
                        </div>

                        <div className="pl-leg__side">
                            <span className="pl-leg__odds">{leg.price_other.toFixed(2)}</span>
                            <span className="pl-leg__provider">{leg.provider}</span>
                        </div>
                    </li>
                ))}
            </ul>
        </article>
    );
};

/* ─────────────── container ─────────────── */

export interface ParlayBetsProps {
    response?: ParlayBetResponse | null;
}

const ParlayBets: React.FC<ParlayBetsProps> = ({ response }) => {
    const parlays = response?.parlays ?? [];

    if (parlays.length === 0) {
        return <p className="pl__empty">No parlays available right now.</p>;
    }

    return (
        <div className="pl">
            {parlays.map((parlay, index) => (
                <ParlayCard
                    key={
                        parlay.parlay_odds?.length
                            ? parlay.parlay_odds.map(legKey).join('|')
                            : `parlay-${index}`
                    }
                    parlay={parlay}
                />
            ))}
        </div>
    );
};

export default ParlayBets;
