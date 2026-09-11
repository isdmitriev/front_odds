import React from 'react';
import {Routes, Route} from 'react-router-dom';
import {NavLink} from "react-router-dom";
import  '../calculators/CalculatorTabs.css';
export default function BetTrackerTab() {
    return (<div>
        <div className='calc-tabs'>
            <NavLink className='calc-tabs__link' to={''}>My bets</NavLink>
        </div>

    </div>);
}