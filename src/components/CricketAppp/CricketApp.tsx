import React from "react";
import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";

import TabBar from "../BetSignalsNavBar/TabBar";
import SportsTab from "../BetsSignalsSportsTab/SportsTab";

const CricketApp: React.FC = () => (
    <BrowserRouter>
        <TabBar />

        <main className="tabbar-offset">
            <Routes>
                <Route path="/" element={<Navigate to="/feed" replace />} />
                <Route path="/feed/*" element={<SportsTab />} />
                {/* your pages, e.g.: */}
                {/* <Route path="/sheet" element={<SheetPage />} /> */}
                {/* <Route path="/simulator" element={<SimulatorPage />} /> */}
                {/* <Route path="/record" element={<RecordPage />} /> */}
            </Routes>
        </main>
    </BrowserRouter>
);

export default CricketApp;
