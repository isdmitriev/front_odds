import React from "react";
import { NavLink } from "react-router-dom";

import { FeedIcon, RecordIcon, SheetIcon, SimulatorIcon } from "./TabBarIcons";
import "./TabBar.css";

interface Tab {
    label: string;
    to: string;
    Icon: React.FC<{ className?: string }>;
    /** true = active only on the exact path (needed for "/") */
    end?: boolean;
}

/** Tab routes. FEED = signals feed with the Cricket / Football switch on /feed/*; set your own paths for the rest. */
export const TABS: Tab[] = [
    { label: "FEED", to: "/feed", Icon: FeedIcon }, // active on /feed and /feed/football
    { label: "SHEET", to: "/sheet", Icon: SheetIcon },
    { label: "SIMULATOR", to: "/simulator", Icon: SimulatorIcon },
    { label: "RECORD", to: "/record", Icon: RecordIcon },
];

const TabBar: React.FC = () => (
    <nav className="tabbar" aria-label="Main">
        <ul className="tabbar__list">
            {TABS.map(({ label, to, Icon, end }) => (
                <li key={to} className="tabbar__item">
                    <NavLink
                        to={to}
                        end={end}
                        className={({ isActive }) => `tabbar__link${isActive ? " tabbar__link--active" : ""}`}
                    >
                        <Icon className="tabbar__icon" />
                        <span className="tabbar__label">{label}</span>
                    </NavLink>
                </li>
            ))}
        </ul>
    </nav>
);

export default TabBar;
