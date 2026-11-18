import React from "react";
import { useNavigate } from "react-router-dom";
import ArbitrageLinesMenu from "./ArbitrageLinesMenu";
import ArbitrageCard from "../ArbitrageCard";
import ArbitrageOutcomes from "./ArbitrageOutcomes";
import ArbitrageOddsTable, { OddsGroup } from "./ArbitrageOddsTable";
import Section from "./Section";
import type { ArbitrageBet } from "./arbitrageFormat";
// import "./ValueBets.css";
import "../ValueBets.css"
import "../Arbitrage.css";
import "./ArbitrageLines.css";

/** Банк для сумм и Outcomes. */
const BANK = 100;

interface Props {
    /** Вилка для шапки. undefined/null — показывается скелетон загрузки. */
    arbitrage?: ArbitrageBet | null;
    /** Коэффициенты по линии (ваш MarketGroup[]). */
    odds_lines?: OddsGroup[] | null;
}

/** Страница деталей арбитража. Только отображение — данные приходят через props. */
export default function ArbitrageLines({ arbitrage, odds_lines }: Props) {
    const navigate = useNavigate();
    const groups = odds_lines ?? [];

    return (
        <div className="vb-page arb-page arl-page">
            <ArbitrageLinesMenu arbitrage={arbitrage} onBack={() => navigate(-1)} />

            {!arbitrage ? (
                <div className="arl-stack" aria-busy="true">
                    <div className="arl-card vb-row--skeleton" style={{ minHeight: 170 }} />
                    <div className="arl-card vb-row--skeleton" style={{ minHeight: 220 }} />
                    <div className="arl-card vb-row--skeleton" style={{ minHeight: 260 }} />
                </div>
            ) : (
                <div className="arl-stack">
                    <ArbitrageCard arb={arbitrage} bank={BANK} />
                    <ArbitrageOutcomes arb={arbitrage} bank={BANK} />
                    {groups.length > 0 ? (
                        groups.map((g, i) => (
                            <ArbitrageOddsTable key={`${g.market_config}-${g.line}-${i}`} group={g} legs={arbitrage.legs} />
                        ))
                    ) : (
                        <Section title="Odds">
                            <div className="arl-placeholder">No odds data</div>
                        </Section>
                    )}
                </div>
            )}
        </div>
    );
}
