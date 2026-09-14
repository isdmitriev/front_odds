import React from 'react';
import {Routes, Route} from 'react-router-dom';
import {NavLink} from "react-router-dom";
import KellyCalculator from "./KellyCalculator";
import './CalculatorTabs.css';
import BestParlaysView from "../parlayBets/BestParlaysView";
import EVCalculator from "./expectedValue";
import NoVigCalculator from "./noVig/noVigCalculator";

export default function CalculatorsTab() {
    return (
        <div>
            <div className='calc-tabs'>
                <NavLink className='calc-tabs__link' to={'/calculators/kelly'}>Kelly

                </NavLink>
                <NavLink className='calc-tabs__link' to={'/calculators/expectedValue'}>Expected Value

                </NavLink>
                <NavLink className='calc-tabs__link' to={'/calculators/noVig'}>No-Vig

                </NavLink>
                <NavLink className='calc-tabs__link' to={'/calculators/parlays'}>Parlay Bets

                </NavLink>
                <NavLink className='calc-tabs__link' to={'/calculators/parlays/best'}>Parlays Best

                </NavLink>
            </div>
            <div>
                <Routes>
                    <Route path="kelly" element={<KellyCalculator/>}>

                    </Route>
                    <Route path="expectedValue/:price?" element={<EVCalculator/>}>
                    </Route>

                    <Route path="expectedValue/:price/:fixture_id/:outcome_id/:bookmaker" element={<EVCalculator/>}>
                    </Route>




                    <Route path="noVig" element={<NoVigCalculator/>}>

                    </Route>
                    <Route path="kelly/:price/:trueProb" element={<KellyCalculator/>}/>
                    <Route path="kelly/:price/:fixture_id/:outcome_id/:bookmaker" element={<KellyCalculator/>}/>
                    <Route path="kelly/:price/:trueProb/:fixture_id/:outcome_id/:bookmaker" element={<KellyCalculator/>}/>
                    <Route path="kelly/:price" element={<KellyCalculator/>}/>
                    <Route path="parlays/best" element={<BestParlaysView/>}/>

                </Routes>

            </div>
        </div>

    );
}