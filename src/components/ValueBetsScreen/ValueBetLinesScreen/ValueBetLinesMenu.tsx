import React from "react";
import {EventOddEV} from "../valueBetsFormat";
import { Link } from "react-router-dom";
import {
    CalculatorIcon,
    CalendarIcon,
    ChartBoardIcon,
    ChevronLeftIcon,
    EyeOffIcon,
    FlagIcon,
    GridIcon,
    PlusCircleIcon,
    ReceiptIcon,
} from "./Icons";

export interface LinesRouteParams {
    fixture_id: string;
    selection_config: string;
}

interface MenuItem {
    key: string;
    title: string;
    Icon: (p: { size?: number }) => React.ReactElement;
    /** Путь для кнопки. Пусто — кнопка-заглушка. */
    to?: (p: LinesRouteParams,bet?: EventOddEV | null) => string;
    accent?: boolean;
}

/**
 * Кнопки панели. Впишите пути в `to`, например:
 *   to: ({ fixture_id }) => `/odds-screen/${fixture_id}`
 */
export const LINES_MENU: MenuItem[] = [
    { key: "odds", title: "Odds screen", Icon: GridIcon,to: ({ fixture_id }) =>`/odds/event-odds/${encodeURIComponent(fixture_id)}`},
    { key: "schedule", title: "Schedule", Icon: CalendarIcon },
    { key: "chart", title: "Line history", Icon: ChartBoardIcon },
    { key: "bets", title: "Bets", Icon: ReceiptIcon },
    { key: "calculator", title: "Calculator", Icon: CalculatorIcon,to: (_, bet) =>
            `/calculators/kelly/${[
                bet?.price_other,        // fixture_id
                bet?.true_prob_1xbet,        // outcome_id
                bet?.fixture_id,          // bookmaker
                bet?.selection_config,       // price
                bet?.provider,   // trueProb
            ].map((v) => encodeURIComponent(String(v ?? ""))).join("/")}` },
    { key: "report", title: "Report", Icon: FlagIcon },
    { key: "hide", title: "Hide", Icon: EyeOffIcon },
    { key: "add", title: "Add", Icon: PlusCircleIcon, accent: true },
];

interface Props {
    params: LinesRouteParams;
    bet?: EventOddEV | null;
    onBack: () => void;
}

export default function ValueBetLinesMenu({ params,bet, onBack }: Props) {
    return (
        <div className="vbl-topbar">
            <button type="button" className="vbl-back" onClick={onBack}>
                <ChevronLeftIcon size={16} />
                Back
            </button>

            <nav className="vbl-menu" aria-label="Bet tools">
                {LINES_MENU.map(({ key, title, Icon, to, accent }) => {
                    const cls = `vbl-menu__btn${accent ? " vbl-menu__btn--accent" : ""}`;
                    return to ? (
                        <Link key={key} to={to(params,bet)} className={cls} title={title} aria-label={title}>
                            <Icon size={20} />
                        </Link>
                    ) : (
                        <button key={key} type="button" className={cls} title={title} aria-label={title}>
                            <Icon size={20} />
                        </button>
                    );
                })}
            </nav>
        </div>
    );
}
