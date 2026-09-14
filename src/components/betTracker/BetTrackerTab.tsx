import React from 'react';
import {Routes, Route} from 'react-router-dom';
import {NavLink} from "react-router-dom";
import  '../calculators/CalculatorTabs.css';
import UserBetsView from "./userBets/UserBetsView";
import UserBetscardView from "./userBets/UserBetscardView";
export default function BetTrackerTab() {
    return (<div>
        <div className='calc-tabs'>
            <NavLink className='calc-tabs__link' to={'/bet-tracker/bets'}>My bets</NavLink>
            <NavLink className='calc-tabs__link' to={'/bet-tracker/bets-card'}>My bets(card)</NavLink>
        </div>
        <div>
            <Routes>
                <Route path='bets' element={<UserBetsView/>}/>
                <Route path='bets-card' element={<UserBetscardView/>}/>
            </Routes>
        </div>

    </div>);
}