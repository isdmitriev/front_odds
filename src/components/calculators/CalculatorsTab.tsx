import { Routes, Route, NavLink, Navigate, useLocation } from 'react-router-dom';
import KellyCalculator from './KellyCalculator';
import BestParlaysView from '../parlayBets/BestParlaysView';
import EVCalculator from './expectedValue';
import NoVigCalculator from './noVig/noVigCalculator';
import LowHoldCalculator from "./LowHold/LowHoldCalculator";
import MiddleBetCalculator from "./MiddleBet/MiddleBetCalculator";
import './CalculatorTabs.css';

type CalcTab = {
    label: string;
    path: string;   // полный путь
    title: string;  // заголовок страницы, когда таб активен
    end?: boolean;  // точное совпадение пути (для вложенных путей)
};

// Новый калькулятор = строка здесь + <Route> ниже
const TABS: CalcTab[] = [
    { label: 'Kelly Calculator', path: '/calculators/kelly', title: 'Kelly Criterion Calculator for Sports Betting' },
    { label: 'Expected Value Calculator', path: '/calculators/expectedValue', title: 'Expected Value (EV) Calculator for Sports Betting' },
    { label: 'No-Vig Fair Odds Calculator', path: '/calculators/noVig', title: 'No-Vig Fair Odds Calculator' },
    { label: 'Arbitrage Calculator', path: '/calculators/arbitrage', title: 'Arbitrage Calculator' },
    {label:'Low Hold Calculator', path: '/calculators/low-hold-calculator', title: 'Low Hold Calculator' },
    {label: 'Mddle Calculator',path:'/calculators/middle-calculator',title: 'Middle Calculator' },
    { label: 'Parlay Calculator', path: '/calculators/parlays', title: 'Parlay Calculator', end: true },
    { label: 'Best Parlays', path: '/calculators/parlays/best', title: 'Best Parlays' },
];

function useActiveTab() {
    const { pathname } = useLocation();
    // самый длинный подходящий путь: /parlays/best важнее /parlays
    return [...TABS]
        .sort((a, b) => b.path.length - a.path.length)
        .find((t) => (t.end ? pathname === t.path : pathname === t.path || pathname.startsWith(t.path + '/')));
}

export default function CalculatorsTab() {
    const active = useActiveTab();

    return (
        <div className='calc-page'>
            <h1 className='calc-page__title'>{active?.title ?? 'Sports Betting Calculators'}</h1>

            <nav className='calc-nav' aria-label='Calculators'>
                {TABS.map((t) => (
                    <NavLink
                        key={t.path}
                        to={t.path}
                        end={t.end}
                        className={({ isActive }) => (isActive ? 'calc-nav__link calc-nav__link--active' : 'calc-nav__link')}
                    >
                        {t.label}
                    </NavLink>
                ))}
            </nav>

            <div className='calc-page__content'>
                <Routes>
                    <Route index element={<Navigate to='kelly' replace/>}/>
                    <Route path='middle-calculator' element={<MiddleBetCalculator/>}/>
                    <Route path='middle-calculator/:id' element={<MiddleBetCalculator/>}/>

                    <Route path='kelly' element={<KellyCalculator/>}/>
                    <Route path='kelly/:price' element={<KellyCalculator/>}/>
                    <Route path='kelly/:price/:trueProb' element={<KellyCalculator/>}/>
                    <Route path='kelly/:price/:fixture_id/:outcome_id/:bookmaker' element={<KellyCalculator/>}/>
                    <Route path='kelly/:price/:trueProb/:fixture_id/:outcome_id/:bookmaker' element={<KellyCalculator/>}/>

                    <Route path='low-hold-calculator/:hold_id?' element={<LowHoldCalculator/>}/>
                    <Route path='expectedValue/:price?' element={<EVCalculator/>}/>
                    <Route path='expectedValue/:price/:fixture_id/:outcome_id/:bookmaker' element={<EVCalculator/>}/>

                    <Route path='noVig' element={<NoVigCalculator/>}/>

                    {/* TODO: компонент калькулятора парлеев — сейчас роута нет */}
                    {/* <Route path='parlays' element={<ParlayCalculator/>}/> */}
                    <Route path='parlays/best' element={<BestParlaysView/>}/>
                </Routes>
            </div>
        </div>
    );
}
