import ValueBetOddsLinesResponse from "../../../common/ValueBetLines";
import React from "react";
import { useNavigate } from "react-router-dom";
import ValueBetLinesMenu from "./ValueBetLinesMenu";
import { BetHeader, ToWin } from "./BetSummary";
import EvAnalysis from "./EvAnalysis";
import OddsTable from "./OddsTable";
import "../ValueBets.css";
import "./ValueBetLines.css";

interface Props {
    /** Ответ бэкенда. undefined — показывается скелетон загрузки. */
    response?: ValueBetOddsLinesResponse | null;
    /** Нужны только для путей в панели иконок сверху. */
    fixture_id?: string;
    selection_config?: string;
}

/** Страница деталей +EV ставки. Только отображение — данные приходят через props. */
export default function ValueBetLines({ response, fixture_id = "", selection_config = "" }: Props) {
    const navigate = useNavigate();

    const best = response?.stats_ev?.best ?? null;
    const stats = response?.stats_ev?.stats ?? [];
    const groups = response?.odds_lines ?? [];

    return (
        <div className="vb-page vbl-page">
            <ValueBetLinesMenu params={{ fixture_id, selection_config }} bet={best} onBack={() => navigate(-1)} />

            {!response ? (
                <div className="vbl-stack" aria-busy="true">
                    <div className="vbl-card vb-row--skeleton" style={{ minHeight: 190 }} />
                    <div className="vbl-card vb-row--skeleton" style={{ minHeight: 70 }} />
                    <div className="vbl-card vb-row--skeleton" style={{ minHeight: 260 }} />
                </div>
            ) : (
                <div className="vbl-stack">
                    {best && <BetHeader bet={best} />}
                    {best && <ToWin bet={best} />}
                    <EvAnalysis stats={stats} />
                    {groups.map((g, i) => (
                        <OddsTable key={`${g.market_config}-${g.line}-${i}`} group={g} best={best} />
                    ))}
                    {!best && stats.length === 0 && groups.length === 0 && (
                        <div className="vb-empty">No data for this bet</div>
                    )}
                </div>
            )}
        </div>
    );
}
