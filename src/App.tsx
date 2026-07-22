import React from 'react';
import logo from './logo.svg';
import './App.css';
import {mockEvents} from "./mockData";
import {mockOddMarkets} from "./mockData";
import OddMarket from "./components/OddMarket";

import TournamentList from "./components/tournaments/TournamentList";
import EventList from "./components/events/EventList";
import Tournaments from "./components/tournaments/Tournaments";

function App() {
    return (
        <div>
            <div>
                <Tournaments/>


            </div>


            {/*<div>*/}
            {/*    {mockOddMarkets.map((market, index) => (*/}
            {/*        <OddMarket key={index} market_conf={market.market_conf} outcomes={market.outcomes}/>*/}
            {/*    ))}*/}
            {/*</div>*/}
        </div>)
}


export default App;
