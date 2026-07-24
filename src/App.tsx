import React from 'react';
import logo from './logo.svg';
import './App.css';
import {mockEvents} from "./mockData";
import {mockOddMarkets} from "./mockData";
import OddMarket from "./components/OddMarket";
import {BrowserRouter, Route, Routes} from "react-router-dom";
import TournamentList from "./components/tournaments/TournamentList";
import EventList from "./components/events/EventList";
import Tournaments from "./components/tournaments/Tournaments";
import Odds from "./components/odds/Odds";
import Events from "./components/events/Events";


function App() {
    return (
        <BrowserRouter>
            <div className="app-container">
                <Routes>
                    <Route path={'/'} element={<Tournaments/>}>

                    </Route>
                    <Route path={'/tournament/events/:tournament_id'} element={<Events/>}>

                    </Route>
                    <Route path={'/odds/event-odds/:fixture_id'} element={<Odds/>}>


                    </Route>


                </Routes>

            </div>

        </BrowserRouter>);


}


export default App;
