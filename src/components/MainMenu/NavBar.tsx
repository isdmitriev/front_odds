import React, { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { IconChevronDown } from '@tabler/icons-react';
import { NAV_ITEMS, MORE_TOOLS, type NavLinkItem, type NavIcon } from './navConfig';
import './NavBar.css';

const isActive = (pathname: string, item: NavLinkItem): boolean =>
    (item.match ?? [item.to]).some((prefix) =>
        prefix === '/' ? pathname === '/' : pathname === prefix || pathname.startsWith(prefix + '/'),
    );

const NavBar: React.FC = () => {
    const { pathname } = useLocation();

    return (
        <header className="nav">
            <nav className="nav__inner" aria-label="Main">
                {/* основные пункты — на узком экране прокручиваются */}
                <div className="nav__scroll">
                    {NAV_ITEMS.map((item) => (
                        <NavItemLink key={item.to} item={item} active={isActive(pathname, item)}/>
                    ))}
                </div>

                {/* More Tools вне прокрутки, чтобы выпадающее меню не обрезалось */}
                {MORE_TOOLS.children.length > 0 && <MoreTools pathname={pathname}/>}
            </nav>
        </header>
    );
};

function NavItemLink({ item, active }: { item: NavLinkItem; active: boolean }) {
    return (
        <Link
            to={item.to}
            className={`nav__link${active ? ' nav__link--active' : ''}`}
            aria-current={active ? 'page' : undefined}
        >
            <ItemIcon icon={item.icon}/>
            <span>{item.label}</span>
        </Link>
    );
}

function ItemIcon({ icon: Icon }: { icon?: NavIcon }) {
    return Icon ? <Icon className="nav__icon" size={18} stroke={1.5}/> : null;
}

function MoreTools({ pathname }: { pathname: string }) {
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const menuId = useId();

    const groupActive = MORE_TOOLS.children.some((c) => isActive(pathname, c));

    // закрыть при переходе
    useEffect(() => setOpen(false), [pathname]);

    // закрыть по клику вне и по Esc
    useEffect(() => {
        if (!open) return;
        const onClick = (e: MouseEvent) => {
            if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false);
        };
        document.addEventListener('mousedown', onClick);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onClick);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);

    return (
        <div className="nav__more" ref={rootRef}>
            <button
                type="button"
                className={`nav__link nav__more-btn${groupActive ? ' nav__link--active' : ''}${open ? ' nav__more-btn--open' : ''}`}
                aria-expanded={open}
                aria-controls={menuId}
                onClick={() => setOpen((v) => !v)}
            >
                <ItemIcon icon={MORE_TOOLS.icon}/>
                <span>{MORE_TOOLS.label}</span>
                <IconChevronDown className="nav__chevron" size={14} stroke={1.75}/>
            </button>

            {open && (
                <div id={menuId} className="nav__menu">
                    {MORE_TOOLS.children.map((item) => {
                        const active = isActive(pathname, item);
                        return (
                            <Link
                                key={item.to + item.label}
                                to={item.to}
                                className={`nav__menu-link${active ? ' nav__menu-link--active' : ''}`}
                                aria-current={active ? 'page' : undefined}
                                onClick={() => setOpen(false)}
                            >
                                <ItemIcon icon={item.icon}/>
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default NavBar;
