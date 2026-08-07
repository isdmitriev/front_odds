import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import './app.css';

import NavBar from "./components/NavBar/NavBar";
import Placeholder from './Placeholder';
import Tournaments from "./components/tournaments/Tournaments";
import Events from "./components/events/Events";
import EventFeedOdds from "./components/eventFeed/EventFeedOdds";

function App() {
    return (
        <BrowserRouter>
            <div className="app-container">
                <NavBar />

                <main className="app-content">
                    <Routes>
                        <Route path="/" element={<Tournaments />} />
                        <Route path="/tournament/events/:tournament_id" element={<Events />} />
                        <Route path="/odds/event-odds/:fixture_id" element={<EventFeedOdds />} />

                        <Route
                            path="/positive-ev"
                            element={
                                <Placeholder
                                    title="Positive EV"
                                    description="Outcomes priced above their fair probability, using 1xBet as the reference book."
                                />
                            }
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
                            path="/bet-tracker"
                            element={
                                <Placeholder
                                    title="Bet tracker"
                                    description="Your placed bets, settled results, and running profit."
                                />
                            }
                        />
                        <Route
                            path="/sportsbooks"
                            element={
                                <Placeholder
                                    title="Sportsbooks"
                                    description="The bookmakers covered by the feed and what each one offers."
                                />
                            }
                        />

                        <Route
                            path="*"
                            element={
                                <Placeholder
                                    title="Page not found"
                                    description="Check the address, or pick a section from the menu above."
                                />
                            }
                        />
                    </Routes>
                </main>
            </div>
        </BrowserRouter>
    );
}

export default App;
