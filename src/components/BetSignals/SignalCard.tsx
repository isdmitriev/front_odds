import React from "react";

import { CricketEventSignals } from "../../common/BetSignals";
import {
    clamp,
    formatEdge,
    formatMarket,
    formatPct,
    formatStart,
    formatToss,
    impliedPct,
} from "./formatters";

const SEGMENTS = 24;

interface SignalCardProps {
    event: CricketEventSignals;
    onOpenMatchSheet: (fixtureId: string) => void;
}

const SignalCard: React.FC<SignalCardProps> = ({ event, onOpenMatchSheet }) => {
    const s = event.best_signal;
    const toss = formatToss(event.to_toss??0);
    const start = formatStart(event.start_time);
    const filled = Math.round((clamp(s.fair_pct) / 100) * SEGMENTS);
    const rating = event.msi_model_rating;
    const tick = impliedPct(s.price);

    return (
        <article className="sig-card">
            <header className="sig-card__head">
                <div className="sig-card__titles">
                    <h3 className="sig-card__title" title={event.event_name}>
                        {event.event_name}
                    </h3>
                    <p className="sig-card__market" title={formatMarket(s)}>
                        {formatMarket(s)}
                    </p>
                </div>

                {toss ? (
                    <span className="sig-card__pill">
                        <i className="sig-card__pill-dot" aria-hidden="true" />
                        {toss}
                    </span>
                ) : (
                    start && <span className="sig-card__pill sig-card__pill--ghost">{start}</span>
                )}
            </header>

            <div className="sig-card__body">
                <div className="sig-card__fair" title="Fair probability (MSI model)">
                    {formatPct(s.fair_pct)}
                </div>
                <div className="sig-card__edge-block">
                    <div className="sig-card__consensus">
                        MARKET CONSENSUS {formatPct(s.market_consensus_pct)}
                    </div>
                    <div className={`sig-card__edge${s.edge_pct < 0 ? " sig-card__edge--neg" : ""}`}>
                        {formatEdge(s.edge_pct)} EDGE
                    </div>
                </div>
            </div>

            <div
                className="sig-card__bar"
                role="img"
                aria-label={`Fair ${formatPct(s.fair_pct)}, market ${formatPct(s.market_consensus_pct)}`}
            >
                {Array.from({ length: SEGMENTS }, (_, i) => (
                    <span key={i} className={`sig-card__seg${i < filled ? " sig-card__seg--on" : ""}`} />
                ))}
            </div>

            <div className="sig-card__meta">
                <span>
                    MSI MODEL{rating != null ? ` · ${Math.round(rating)}/100 RATING` : ""}
                </span>
                <span title={`Odds ${s.price.toFixed(2)} · ${s.n_books} books`}>
                    MKT TICK {formatPct(tick)}
                </span>
            </div>

            <button
                type="button"
                className="sig-card__btn"
                onClick={() => onOpenMatchSheet(event.fixture_id)}
            >
                OPEN MATCH SHEET <span aria-hidden="true">→</span>
            </button>
        </article>
    );
};

export default SignalCard;
