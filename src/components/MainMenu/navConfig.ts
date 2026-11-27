import type { ComponentType } from 'react';
import {
    IconDice,

    IconZoomMoney,
    IconTable,
    IconCricket,
    IconCalculator,
    IconChartBar,
    IconUserPlus,
    IconTools,
    IconTournament,
    IconHome,
    IconReceipt2,
} from '@tabler/icons-react';
import IconLowhold from './IconLowhold';
import IconMiddles from './IconMiddles';

export type NavIcon = ComponentType<{ size?: number | string; stroke?: number | string; className?: string }>;

export interface NavLinkItem {
    label: string;
    to: string;
    /** Префиксы путей, при которых пункт подсвечен. Если не указать — [to] */
    match?: string[];
    icon?: NavIcon;
}

export interface NavGroupItem {
    label: string;
    icon?: NavIcon;
    /** Пункты выпадающего меню */
    children: NavLinkItem[];
}

export type NavItem = NavLinkItem | NavGroupItem;

// Пути — проверь и пропиши свои
export const NAV_ITEMS: NavLinkItem[] = [
    { label: 'Positive EV', to: '/positive-ev', icon: IconDice },
    { label: 'Arbitrage', to: '/arbitrage', icon: IconZoomMoney },
    { label: 'Middles', to: '/middles', icon: IconMiddles },
    { label: 'Low Hold', to: '/lowhold', icon: IconLowhold },
    { label: 'Sportsbook Screen', to: '/sportsbooks', icon: IconTable },
    { label: 'Cricket', to: '/cricket', icon: IconCricket },
    { label: 'Calculators', to: '/calculators', icon: IconCalculator },
    { label: 'Bet Tracker', to: '/bet-tracker', icon: IconChartBar },
    { label: 'Register', to: '/register', icon: IconUserPlus },
];

export const MORE_TOOLS: NavGroupItem = {
    label: 'More Tools',
    icon: IconTools,
    children: [
        // Новый инструмент — одна строка:
        // { label: 'Название', to: '/путь', icon: IconSomething },
        { label: 'Tournaments', to: '/', match: ['/', '/tournament', '/odds'], icon: IconTournament },
        { label: 'Landing', to: '/landing', icon: IconHome },
        { label: 'Best Odds', to: '/best-odds-view', icon: IconHome },
        { label: 'Parlay Builder', to: '/parlay-builder', icon: IconReceipt2 },
    ],
};
