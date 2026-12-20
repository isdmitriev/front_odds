import React from "react";
import { Navigate, NavLink, Route, Routes } from "react-router-dom";

import CricketBetSignalsPanel from "../BetSignals/CricketBetSignalsPanel";
import "./SportsTab.css";

const linkClass = ({ isActive }: { isActive: boolean }) =>
    `sports-tabs__link${isActive ? " sports-tabs__link--active" : ""}`;

/** Football placeholder until the football signals panel exists */
const FootballSignals: React.FC = () => <div className="sports-tab__empty">FOOTBALL SIGNALS · COMING SOON</div>;

/** Mount it as <Route path="/feed/*" element={<SportsTab/>}/> */
export default function SportsTab() {
    return (
        <div className="sports-tab">
            <div className="sports-tab__bar">
                <nav className="sports-tabs" aria-label="Sport">
                    {/* end: CRICKET is not active on /feed/football */}
                    <NavLink className={linkClass} to="/feed" end>CRICKET</NavLink>
                    <NavLink className={linkClass} to="/feed/football">FOOTBALL</NavLink>
                </nav>
            </div>

            <div className="sports-tab__content">
                <Routes>
                    <Route index element={<CricketBetSignalsPanel />} />
                    <Route path="football" element={<FootballSignals />} />
                    {/* unknown sub-path → Cricket */}
                    <Route path="*" element={<Navigate to="/feed" replace />} />
                </Routes>
            </div>
        </div>
    );
}
