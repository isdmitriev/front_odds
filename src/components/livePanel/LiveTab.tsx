import React from 'react';
import {Routes, Route} from 'react-router-dom';
import {NavLink,Navigate} from "react-router-dom";
import LiveEventsView from "./LiveEventsView";
import './CalculatorTabs.css';

import BestOddLiveView from "./bestOddsLive/BestOddLiveView";

export default function LiveTab() {
    return (
        <div>
            <div className='calc-tabs'>
                <NavLink className='calc-tabs__link' to={'/live-tab/matches'}>live matches

                </NavLink>
                <NavLink className='calc-tabs__link' to={'/live-tab/odds'}>best live odds

                </NavLink>

            </div>
            <div>
                <Routes>
                    <Route index element={<Navigate to="matches" replace />} />
                    <Route path="matches" element={<LiveEventsView/>}>

                    </Route>
                    <Route path="odds" element={<BestOddLiveView/>}>
                    </Route>


                </Routes>

            </div>
        </div>

    );
}

