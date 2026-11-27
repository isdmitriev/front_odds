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
} from "../../common/Icons";
import type { MiddleBet } from "./middleFormat";

interface MenuItem {
    key: string;
    title: string;
    Icon: (p: { size?: number }) => React.ReactElement;
    /** Путь для кнопки; получает миддл целиком. Пусто — заглушка. */
    to?: (middle: MiddleBet) => string;
    accent?: boolean;
}

/**
 * Кнопки панели. Впишите пути в `to`, например:
 *   to: (m) => `/odds/event-odds/${encodeURIComponent(m.fixture_id)}`
 */
export const MIDDLE_LINES_MENU: MenuItem[] = [
    { key: "odds", title: "Odds screen", Icon: GridIcon,to: (m) => `/odds/event-odds/${encodeURIComponent(m.fixture_id)}`},
    { key: "schedule", title: "Schedule", Icon: CalendarIcon },
    { key: "calculator", title: "Calculator", Icon: CalculatorIcon,to: (m) => `/calculators/middle-calculator/${encodeURIComponent(m.id)}` },
    { key: "report", title: "Report", Icon: FlagIcon },
    { key: "hide", title: "Hide", Icon: EyeOffIcon },
    { key: "add", title: "Add", Icon: PlusCircleIcon, accent: true },
];

interface Props {
    middle?: MiddleBet | null;
    onBack: () => void;
}

export default function MiddleLinesMenu({ middle, onBack }: Props) {
    return (
        <div className="arl-topbar">
            <button type="button" className="arl-back" onClick={onBack}>
                <ChevronLeftIcon size={16} />
                Back
            </button>

            <nav className="arl-menu" aria-label="Middle tools">
                {MIDDLE_LINES_MENU.map(({ key, title, Icon, to, accent }) => {
                    const cls = `arl-menu__btn${accent ? " arl-menu__btn--accent" : ""}`;
                    return to && middle ? (
                        <Link key={key} to={to(middle)} className={cls} title={title} aria-label={title}>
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
