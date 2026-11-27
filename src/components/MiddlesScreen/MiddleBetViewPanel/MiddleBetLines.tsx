import React from "react";
import { useNavigate } from "react-router-dom";
import MiddleLinesMenu from "./MiddleLinesMenu";
import MiddleCard from "../MiddleCard";
import MiddleOutcomes from "./MiddleOutcomes";
import MiddleOddsTable from "./MiddleOddsTable";
import type { OddsGroup } from "./middleOdds";
import { DEFAULT_BANK, MiddleBet } from "../middleFormat";
import "../../common/ValueBets.css";
import "../../common/Arbitrage.css";
import "../../common/ArbitrageLines.css";
import "./Middle.css";

interface Props {
    middle?: MiddleBet | null;
    /** Линия первого плеча (ваш MarketGroup[]) */
    line1?: OddsGroup[] | null;
    /** Линия второго плеча (ваш MarketGroup[]) */
    line2?: OddsGroup[] | null;
    loading?: boolean;
    error?: string | null;
    bank?: number;
}

/** Панель деталей миддла. Только отображение — данные приходят через props. */
export default function MiddleBetLines({ middle, line1, line2, loading = false, error, bank = DEFAULT_BANK }: Props) {
    const navigate = useNavigate();

    return (
        <div className="vb-page arb-page arl-page mid-page">
            <MiddleLinesMenu middle={middle} onBack={() => navigate(-1)} />

            {loading ? (
                <div className="arl-stack" aria-busy="true">
                    <div className="arl-card vb-row--skeleton" style={{ minHeight: 190 }} />
                    <div className="arl-card vb-row--skeleton" style={{ minHeight: 220 }} />
                    <div className="arl-card vb-row--skeleton" style={{ minHeight: 260 }} />
                </div>
            ) : !middle ? (
                <div className="vb-empty">{error ?? "Middle not found"}</div>
            ) : (
                <div className="arl-stack">
                    {error && (
                        <div className="vb-alert" role="alert">
                            <span>{error}</span>
                        </div>
                    )}
                    <MiddleCard bet={middle} bank={bank} />
                    <MiddleOutcomes bet={middle} bank={bank} />
                    <MiddleOddsTable bet={middle} line1={line1} line2={line2} />
                </div>
            )}
        </div>
    );
}
