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
import type { LowHoldBet } from "./lowHoldFormat";

interface MenuItem {
    key: string;
    title: string;
    Icon: (p: { size?: number }) => React.ReactElement;
    /** Путь для кнопки; получает low hold целиком и selection_config из URL. Пусто — заглушка. */
    to?: (hold: LowHoldBet, selection_config: string) => string;
    accent?: boolean;
}

/**
 * Кнопки панели. Впишите пути в `to`, например:
 *   to: (hold) => `/odds/event-odds/${encodeURIComponent(hold.fixture_id)}`
 */
export const LOW_HOLD_LINES_MENU: MenuItem[] = [
    { key: "odds", title: "Odds screen", Icon: GridIcon,to: (hold) => `/odds/event-odds/${encodeURIComponent(hold.fixture_id)}`},
    { key: "schedule", title: "Schedule", Icon: CalendarIcon },
    { key: "calculator", title: "Calculator", Icon: CalculatorIcon,to:(hold) => `/calculators/low-hold-calculator/${encodeURIComponent(hold.id)}`},
    { key: "report", title: "Report", Icon: FlagIcon },
    { key: "hide", title: "Hide", Icon: EyeOffIcon },
    { key: "add", title: "Add", Icon: PlusCircleIcon, accent: true },
];

interface Props {
    hold?: LowHoldBet | null;
    selection_config: string;
    onBack: () => void;
}

export default function LowHoldLinesMenu({ hold, selection_config, onBack }: Props) {
    return (
        <div className="arl-topbar">
            <button type="button" className="arl-back" onClick={onBack}>
                <ChevronLeftIcon size={16} />
                Back
            </button>

            <nav className="arl-menu" aria-label="Low hold tools">
                {LOW_HOLD_LINES_MENU.map(({ key, title, Icon, to, accent }) => {
                    const cls = `arl-menu__btn${accent ? " arl-menu__btn--accent" : ""}`;
                    return to && hold ? (
                        <Link key={key} to={to(hold, selection_config)} className={cls} title={title} aria-label={title}>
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
