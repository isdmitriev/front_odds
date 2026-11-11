import React, { useState } from "react";
import { Link } from "react-router-dom";
import { CubeIcon, LeagueIcon, PlusCircleIcon } from "./Icons";
import {
    EventOddEV,
    formatEv,
    formatMoney,
    formatOdds,
    formatProb,
    formatSelection,
    formatStart,
    getEventPath,
    probPercent,
    providerColor,
    providerIconUrl,
    providerInitials,
} from "./valueBetsFormat";

function BookLogo({ bet }: { bet: EventOddEV }) {
    const url = providerIconUrl(bet);
    const [failed, setFailed] = useState(false);

    if (url && !failed) {
        return <img className="vb-book__logo vb-book__logo--img" src={url} alt="" onError={() => setFailed(true)} />;
    }
    return (
        <span className="vb-book__logo" style={{ background: providerColor(bet.provider) }}>
            {providerInitials(bet.provider)}
        </span>
    );
}

interface Props {
    bet: EventOddEV;
}

export default function ValueBetRow({ bet }: Props) {
    const sel = formatSelection(bet);
    const probHigh = probPercent(bet.true_prob_1xbet) >= 50;
    const bookLink = bet.book_link || undefined; // null / "" → без ссылки

    const betContent = (
        <>
            <span className="vb-bet__pick">
                {sel.player && <span className="vb-bet__player">{sel.player}</span>}
                <span className="vb-bet__selection">{sel.pick}</span>
            </span>
            <span className="vb-bet__meta">
                {bet.lig != null && <span className="vb-bet__liq">Liq {formatMoney(bet.lig)}</span>}
                {bet.sum != null && <span className="vb-bet__sum">{formatMoney(bet.sum)}</span>}
                <span className="vb-book" title={bet.provider}>
                    <BookLogo bet={bet} />
                    <span className="vb-book__name">{bet.provider}</span>
                    <span className="vb-book__odds">{formatOdds(bet.price_other)}</span>
                </span>
            </span>
        </>
    );

    return (
        <div className="vb-row">
            <div className="vb-ev">
                <div className="vb-ev__value">{formatEv(bet.ev)}</div>
                <div
                    className={`vb-prob ${probHigh ? "vb-prob--high" : "vb-prob--low"}`}
                    title="True probability (1xbet)"
                >
                    <CubeIcon size={12} />
                    {formatProb(bet.true_prob_1xbet)}
                </div>
            </div>

            {/* Заглушка */}
            <button type="button" className="vb-add" title="Add" aria-label="Add">
                <PlusCircleIcon size={18} />
            </button>

            <div className="vb-event">
                <div className="vb-event__time">{formatStart(bet.start_time)}</div>
                <Link to={getEventPath(bet)} className="vb-event__name">
                    {bet.event_name}
                </Link>
            </div>

            <div className="vb-market">
                <div className="vb-market__league">
                    <LeagueIcon size={12} />
                    <span>{bet.league_name}</span>
                </div>
                <div className="vb-market__title">{sel.market}</div>
                {sel.details && <div className="vb-market__sub">{sel.details}</div>}
            </div>

            {bookLink ? (
                <a className="vb-bet" href={bookLink} target="_blank" rel="noopener noreferrer">
                    {betContent}
                </a>
            ) : (
                <div className="vb-bet vb-bet--static">{betContent}</div>
            )}
        </div>
    );
}
