import React from 'react';

import {BrowserRouter, Routes, Route} from 'react-router-dom';
import './app.css';
import ErrorView from "./components/errorPage/ErrorView";
import NavBar from "./components/NavBar/NavBar";
import Placeholder from './Placeholder';
import Tournaments from "./components/tournaments/Tournaments";
import Events from "./components/events/Events";
import {BetForm} from "./components/betTracker/BetForm";
import TeamGamesView from "./components/sportsBook/teams/teamGames/TeamGamesView";
import ValueBetsView from "./components/valueBets/valueBetsView";
import {RadixTabs} from "./components/sportsBook/sportsBookTab";
import EventOddsPanel from "./components/eventOddsView/EventOddsPanel";
import CalculatorsTab from "./components/calculators/СalculatorsTab";
import FixtureMarketsView from "./components/sportsBook/odds/fixtureMarkets/FixtureMarketsView";
import BestTeamOddsView from "./components/sportsBook/BestTeamOdds/BestTeamOddsView";
import RegisterForm from "./components/auth/RegisterForm";
import Login from "./components/auth/login/Login";
import BetTrackerTab from "./components/betTracker/BetTrackerTab";
import Landing from "./components/landing/Landing";
import LiveGamesView from "./components/livePanel/LiveGamesView";
import LiveEventsView from "./components/livePanel/LiveEventsView";
import LiveOddsPanel from "./components/livePanel/liveOdds/LiveOddsPanel";

function App() {

    return (
        <BrowserRouter>
            <div className="app-container">
                <NavBar/>

                <main className="app-content">
                    <Routes>
                        <Route path="/" element={<Tournaments/>}/>
                        <Route path="/landing" element={<Landing/>}/>
                        <Route path="/error" element={<ErrorView/>}/>
                        <Route path="/register" element={<RegisterForm/>}/>
                        <Route path="/login" element={<Login/>}/>
                        <Route path="/live" element={<LiveEventsView/>}/>

                        <Route path="/tournament/events/:tournament_id" element={<Events/>}/>
                        <Route path="/odds/event-odds/:fixture_id" element={<EventOddsPanel/>}/>
                        <Route path="/odds/live-event-odds/:fixture_id" element={<LiveOddsPanel/>}/>

                        <Route
                            path="/positive-ev"
                            element={<ValueBetsView/>}


                        />
                        <Route
                            path="/arbitrage"
                            element={
                                <Placeholder
                                    title="Arbitrage"
                                    description="Outcome pairs where the combined prices across bookmakers guarantee a return."
                                />
                            }
                        />
                        <Route
                            path="/bet-tracker/*"
                            element={
                                <BetTrackerTab/>
                            }
                        />
                        <Route
                            path="/sportsbooks"
                            element={<RadixTabs/>

                            }
                        />

                        <Route
                            path="/calculators/*"
                            element={
                                <CalculatorsTab/>
                            }
                        />
                        <Route
                            path="/markets/:fixture_id"
                            element={
                                <FixtureMarketsView/>
                            }
                        />
                        <Route
                            path="/betform/:fixture_id/:outcome_id/:bookmaker/:price/:ev?"
                            element={
                                <BetForm/>
                            }
                        />

                        <Route
                            path="/bestTeamOdds/:teamId"
                            element={
                                <BestTeamOddsView/>
                            }
                        />
                        <Route
                            path="/teams/games/:teamId"
                            element={
                                <TeamGamesView/>
                            }
                        />


                    </Routes>
                </main>
            </div>
        </BrowserRouter>
    );
}

export default App;
