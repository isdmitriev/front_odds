import "../tournaments/TournamentList.css";
import "./Landing.css";
import {Link} from "react-router-dom";
export default function Landing() {
  return (
    <div className="landing">
      {/* Tournaments */}
      <section className="tournament-list">
        <h2 className="landing-block__title">Tournaments <Link to={'/'}>Tournaments</Link> </h2>
        <div className="tournament-row">
          <p className="landing-block__text">
            Browse all available tournaments and filter them by country. Click
            View Events to see a tournament's matches. In any match card, click
            View Odds to compare prices for every outcome across all bookmakers
            covered by our parser. For each price, you can run the Kelly
            calculator or the Expected Value calculator, or add the bet to your
            personal tracker to monitor its status and analyze it in Bet
            Tracker.
          </p>
        </div>
      </section>

      {/* Register */}
      <section className="tournament-list">
        <h2 className="landing-block__title"><Link to={'/register'}>Register</Link></h2>
        <div className="tournament-row">
          <p className="landing-block__text">
            Create an account to unlock every section of the site. Once
            registered, sign in on the Login page.
          </p>
        </div>
      </section>

      {/* Positive EV */}
      <section className="tournament-list">
        <h2 className="landing-block__title"><Link to={'/positive-ev'}>Positive EV</Link></h2>
        <div className="tournament-row">
          <p className="landing-block__text">
            Available to registered users. A list of value outcomes (+EV) found
            by the service, using 1xBet as the source of true probability. From
            each outcome card you can save the bet to your tracker or open the
            Kelly calculator, which uses 1xBet's probability for that outcome.
            Bets saved from this page are marked as Value in your tracker.
          </p>
        </div>
      </section>

      {/* Bet Tracker */}
      <section className="tournament-list">
        <h2 className="landing-block__title"><Link to={'/bet-tracker'}>Bet Tracker</Link></h2>
        <div className="tournament-row">
          <p className="landing-block__text">
            Your personal dashboard for saved bets, shown as a table or as cards
            with full bet details and status. Statuses are checked and updated
            automatically by the service.
          </p>
        </div>
      </section>

      {/* Calculators */}
      <section className="tournament-list">
        <h2 className="landing-block__title"><Link to={'/calculators'}>Calculators</Link></h2>
        <div className="tournament-row">
          <div className="tournament-row__main">
            <span className="tournament-row__name">Kelly</span>
            <p className="landing-block__text">
              Calculate your optimal stake with the Kelly criterion.
            </p>
          </div>
        </div>
        <div className="tournament-row">
          <div className="tournament-row__main">
            <span className="tournament-row__name">Expected Value</span>
            <p className="landing-block__text">
              Check whether a bet has value (+EV) by entering the odds and your
              own probability for the outcome.
            </p>
          </div>
        </div>
        <div className="tournament-row">
          <div className="tournament-row__main">
            <span className="tournament-row__name">No Vig</span>
            <p className="landing-block__text">
              Remove the bookmaker's margin from the odds.
            </p>
          </div>
        </div>
        <div className="tournament-row">
          <div className="tournament-row__main">
            <span className="tournament-row__name">Parlay Best</span>
            <p className="landing-block__text">
              Parlays found by the service, built only from outcomes with
              positive EV.
            </p>
          </div>
        </div>
        <div className="tournament-row">
          <div className="tournament-row__main">
            <span className="tournament-row__name">Parlay Bets</span>
            <p className="landing-block__text">
              Find parlays based on your own settings.
            </p>
          </div>
        </div>
      </section>

      {/* Sportsbook */}
      <section className="tournament-list">
        <h2 className="landing-block__title"><Link to={'/sportsbooks'}>SportsBook</Link></h2>
        <div className="tournament-row">
          <div className="tournament-row__main">
            <span className="tournament-row__name">All Odds</span>
            <p className="landing-block__text">
              Every cricket outcome found by the service, in a table you can
              filter by any field.
            </p>
          </div>
        </div>
        <div className="tournament-row">
          <div className="tournament-row__main">
            <span className="tournament-row__name">Best Odds</span>
            <p className="landing-block__text">
              The best available price for each outcome across all covered
              bookmakers. Filter by tournament and market, or search by event
              name.
            </p>
          </div>
        </div>
        <div className="tournament-row">
          <div className="tournament-row__main">
            <span className="tournament-row__name">Best Odds (Upcoming)</span>
            <p className="landing-block__text">
              The best available price for each outcome, for events starting
              within the next 24 hours, across all covered bookmakers. Filter by
              tournament and market, or search by event name.
            </p>
          </div>
        </div>
        <div className="tournament-row">
          <div className="tournament-row__main">
            <span className="tournament-row__name">Games</span>
            <p className="landing-block__text">
              Upcoming cricket matches, filterable by tournament and team names.
              Click View Odds to see prices for every market of the event.
            </p>
          </div>
        </div>
        <div className="tournament-row">
          <div className="tournament-row__main">
            <span className="tournament-row__name">Best Odds (Players)</span>
            <p className="landing-block__text">
              The best prices across covered bookmakers for player markets.
              Filter by tournament and market, or search by event name.
            </p>
          </div>
        </div>
        <div className="tournament-row">
          <div className="tournament-row__main">
            <span className="tournament-row__name">Teams</span>
            <p className="landing-block__text">
              A searchable list of teams. Click the icon on the right to see a
              team's upcoming games, the best prices on its outcomes, and the
              best picks for its next matches. Use the search bar at the top to
              find a team.
            </p>
          </div>
        </div>
        <div className="tournament-row">
          <div className="tournament-row__main">
            <span className="tournament-row__name">Bet Builder</span>
            <p className="landing-block__text">
              Find bets that match your criteria. Set a minimum probability and
              minimum odds, pick a market and a tournament, and the service will
              show matching outcomes as cards.
            </p>
          </div>
        </div>
      </section>

      {/* Arbitrage */}
      <section className="tournament-list">
        <h2 className="landing-block__title"><Link to={'/arbitrage'}>Arbitrage</Link></h2>
        <div className="tournament-row">
          <p className="landing-block__text">
            A list of arbitrage opportunities found by the service, mostly for
            live events.
          </p>
        </div>
      </section>
    </div>
  );
}
