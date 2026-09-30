import React from 'react';
import {Link} from 'react-router-dom';
import type {ArbitrageBet, ArbitrageBetLeg} from "../../common/ArbitrageResponse";
import './Arbitrages.css';

// TODO: прописать ссылку на сохранение в трекер
const trackerLink = (_bet: ArbitrageBet): string => '/bet-tracker';

/* ─────────────── leg ─────────────── */

const ArbitrageLeg: React.FC<{ leg: ArbitrageBetLeg }> = ({leg}) => (
    <li className="arb-leg">
        <div className="arb-leg__main">
            {leg.deep_link ? (
                <a
                    className="arb-leg__book arb-leg__book--link"
                    href={leg.deep_link}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {leg.sports_book} ↗
                </a>
            ) : (
                <span className="arb-leg__book">{leg.sports_book}</span>
            )}
            <span className="arb-leg__selection">
                {leg.selection}
                {leg.line !== null && ` ${leg.line}`}
            </span>
        </div>

        <dl className="arb-leg__stats">
            <div className="arb-leg__stat">
                <dt>Price</dt>
                <dd>{leg.price}</dd>
            </div>
            <div className="arb-leg__stat">
                <dt>Prob</dt>
                <dd>{leg.odds_probability}</dd>
            </div>
            <div className="arb-leg__stat">
                <dt>Stake</dt>
                <dd>{leg.stake_percent}%</dd>
            </div>
        </dl>
    </li>
);

/* ─────────────── card ─────────────── */

const ArbitrageCard: React.FC<{ bet: ArbitrageBet }> = ({bet}) => (
    <article className="arb-card">
        <div className="arb-card__top">
            <span className="arb-card__league">{bet.league}</span>
            <span className="arb-card__profit">+{bet.profit_percent}%</span>
        </div>

        <h3 className="arb-card__event">{bet.event_name}</h3>

        <div className="arb-card__meta">
            <time className="arb-card__time" dateTime={bet.start_time}>
                {bet.start_time}
            </time>
            {bet.is_live && <span className="arb-card__badge arb-card__badge--live">Live</span>}
            {bet.is_player_prop && <span className="arb-card__badge">Player prop</span>}
        </div>

        <span className="arb-card__market">{bet.market_type}</span>

        <ul className="arb-card__legs">
            {bet.legs.map((leg, i) => (
                <ArbitrageLeg key={`${leg.sports_book}:${leg.selection}:${i}`} leg={leg}/>
            ))}
        </ul>

        <div className="arb-card__actions">
            <Link className="arb-card__save" to={trackerLink(bet)}>
                Save to tracker
            </Link>
        </div>
    </article>
);

export default ArbitrageCard;
