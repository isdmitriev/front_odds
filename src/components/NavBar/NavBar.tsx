import React from 'react';
import './NavBar.css';
import {Link, useLocation} from 'react-router-dom';

interface NavItem {
    label: string;
    to: string;
    /** Route prefixes that keep this item highlighted. */
    match: string[];
}

const NAV_ITEMS: NavItem[] = [
    {label: 'Landing', to: '/landing', match: ['/register']},
    {label: 'Teams', to: '/cricket/teams', match: ['/teams']},

    {label: 'Register', to: '/register', match: ['/register']},
    {label: 'Positive EV', to: '/positive-ev', match: ['/positive-ev']},
    {
        label: 'Tournaments',
        to: '/',
        // событие и коэффициенты — продолжение раздела турниров
        match: ['/', '/tournament', '/odds'],
    },
    {label: 'Arbitrage', to: '/arbitrage', match: ['/arbitrage']},
    {label: 'Bet tracker', to: '/bet-tracker', match: ['/bet-tracker']},
    {label: 'Sportsbooks', to: '/sportsbooks', match: ['/sportsbooks']},
    {label: 'Calculators', to: '/calculators', match: ['/calculators']},
    {label: 'Live', to: '/cricket', match: ['/cricket']},
    // {label: 'Best Live', to: '/live-best', match: ['/live']}

];

const isActive = (pathname: string, item: NavItem): boolean =>
    item.match.some((prefix) =>
        prefix === '/' ? pathname === '/' : pathname.startsWith(prefix),
    );

const NavBar: React.FC = () => {
    const {pathname} = useLocation();

    return (
        <header className="nav">
            <nav className="nav__inner" aria-label="Main">
                {NAV_ITEMS.map((item) => {
                    const active = isActive(pathname, item);
                    return (
                        <Link
                            key={item.to}
                            to={item.to}
                            className={`nav__link${active ? ' nav__link--active' : ''}`}
                            aria-current={active ? 'page' : undefined}
                        >
                            {item.label}
                        </Link>
                    );
                })}
            </nav>
        </header>
    );
};

export default NavBar;
