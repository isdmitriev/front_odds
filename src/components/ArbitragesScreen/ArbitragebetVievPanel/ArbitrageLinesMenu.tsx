import React from "react";
import { Link } from "react-router-dom";
import {
    CalculatorIcon,
    CalendarIcon,
    ChevronLeftIcon,
    EyeOffIcon,
    FlagIcon,
    GridIcon,
    PlusCircleIcon,
} from "./Icons";
import type { ArbitrageBet } from "./arbitrageFormat";

interface MenuItem {
    key: string;
    title: string;
    Icon: (p: { size?: number }) => React.ReactElement;
    /** Путь для кнопки; получает вилку целиком (event_id, market_kind, legs…). Пусто — заглушка. */
    to?: (arb: ArbitrageBet) => string;
    accent?: boolean;
}

/**
 * Кнопки панели. Впишите пути в `to`, например:
 *   to: (arb) => `/odds/event-odds/${encodeURIComponent(arb.event_id)}`
 */
export const ARBITRAGE_LINES_MENU: MenuItem[] = [
    { key: "odds", title: "Odds screen", Icon: GridIcon,to: (arb) => `/odds/event-odds/${encodeURIComponent(arb.event_id)}`},
    { key: "schedule", title: "Schedule", Icon: CalendarIcon },
    { key: "calculator", title: "Calculator", Icon: CalculatorIcon,to:(arb) => `/calculators/arbitrage-bet/${encodeURIComponent(arb.id)}`},
    { key: "report", title: "Report", Icon: FlagIcon },
    { key: "hide", title: "Hide", Icon: EyeOffIcon },
    { key: "add", title: "Add", Icon: PlusCircleIcon, accent: true },
];

interface Props {
    arbitrage?: ArbitrageBet | null;
    onBack: () => void;
}

export default function ArbitrageLinesMenu({ arbitrage, onBack }: Props) {
    return (
        <div className="arl-topbar">
            <button type="button" className="arl-back" onClick={onBack}>
                <ChevronLeftIcon size={16} />
                Back
            </button>

            <nav className="arl-menu" aria-label="Arbitrage tools">
                {ARBITRAGE_LINES_MENU.map(({ key, title, Icon, to, accent }) => {
                    const cls = `arl-menu__btn${accent ? " arl-menu__btn--accent" : ""}`;
                    return to && arbitrage ? (
                        <Link key={key} to={to(arbitrage)} className={cls} title={title} aria-label={title}>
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
