import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { IconStar, IconSquarePlus } from '@tabler/icons-react';
import './team-totals-view.css';

/* Модели с бэка. Если типы уже описаны у тебя — импортируй свои и удали эти. */
export interface TotalOddData {
    line: number;
    best_over_price: number;
    best_under_price: number;
    avg_over_price: number;
    avg_under_price: number;
    best_over_book: string;
    best_under_book: string;
    best_over_book_link: string | null;
    best_under_book_link: string | null;
    polymarket_over_price?: number | null;
    polymarket_under_price?: number | null;
}

export interface TotalOddsData {
    fixture_id: string;
    home_team: string;
    away_team: string;
    table_name: string;

    event_name: string;
    start_time: string; // ISO 8601
    total_type: string;
    team_name?: string;
    player_name?: string;
    totals?: TotalOddData[];
}

type Props = {
    items: TotalOddsData[];
    /** Путь по клику на команду. Поменяй под свой роут. */
    getOddsPath?: (fixtureId: string, tableName?: string) => string;
    /** Если переданы — под датой появляются звёздочка и плюс */
    onFavorite?: (item: TotalOddsData) => void;
    onAdd?: (item: TotalOddsData) => void;
    emptyText?: string;
};

const defaultOddsPath = (fixtureId: string, tableName?: string) => {
    const base = `/odds/event-odds/${encodeURIComponent(fixtureId)}`;
    return tableName ? `${base}?${new URLSearchParams({ table_name: tableName })}` : base;
};

export default function TeamTotalsView({
    items,
    getOddsPath = defaultOddsPath,
    onFavorite,
    onAdd,
    emptyText = 'No team totals',
}: Props) {
    // по времени, внутри матча — по названию команды
    const sorted = useMemo(
        () => [...items].sort((a, b) =>
            Date.parse(a.start_time) - Date.parse(b.start_time) ||
            a.fixture_id.localeCompare(b.fixture_id) ||
            (a.team_name ?? '').localeCompare(b.team_name ?? '')),
        [items],
    );

    if (!sorted.length) return <div className="ttv__empty">{emptyText}</div>;

    return (
        <div className="ttv">
            <div className="ttv__scroll">
                <table className="ttv__table">
                    <thead>
                        <tr>
                            <th className="ttv__th ttv__th--date" scope="col"><span className="ttv__sr">Start</span></th>
                            <th className="ttv__th ttv__th--team" scope="col">Team</th>
                            <th className="ttv__th ttv__th--best" scope="col">Best odds</th>
                            <th className="ttv__th ttv__th--avg" scope="col">Avg odds</th>
                            <th className="ttv__th ttv__th--poly" scope="col">Polymarket</th>
                        </tr>
                    </thead>

                    {sorted.map((item, i) => (
                        <ItemRows
                            key={`${item.fixture_id}:${item.total_type}:${item.team_name ?? ''}`}
                            item={item}
                            odd={i % 2 === 1}
                            path={getOddsPath(item.fixture_id, item.table_name)}
                            onFavorite={onFavorite}
                            onAdd={onAdd}
                        />
                    ))}
                </table>
            </div>
        </div>
    );
}

/* ---------- одна запись (команда): все её линии ---------- */

type ItemRowsProps = {
    item: TotalOddsData;
    odd: boolean;
    path: string;
    onFavorite?: (item: TotalOddsData) => void;
    onAdd?: (item: TotalOddsData) => void;
};

function ItemRows({ item, odd, path, onFavorite, onAdd }: ItemRowsProps) {
    const lines = useMemo(
        () => [...(item.totals ?? [])].sort((a, b) => a.line - b.line),
        [item.totals],
    );

    const title = item.team_name || item.event_name;
    const matchup = `${abbreviate(item.away_team)} @ ${abbreviate(item.home_team)}`;

    const dateCell = (
        <td className="ttv__td ttv__td--date">
            <span className="ttv__date">{formatStart(item.start_time)}</span>
            {(onFavorite || onAdd) && (
                <span className="ttv__actions">
                    {onFavorite && (
                        <button type="button" className="ttv__icon-btn" title="Add to favorites"
                                aria-label="Add to favorites" onClick={() => onFavorite(item)}>
                            <IconStar size={18} stroke={1.5}/>
                        </button>
                    )}
                    {onAdd && (
                        <button type="button" className="ttv__icon-btn" title="Add"
                                aria-label="Add" onClick={() => onAdd(item)}>
                            <IconSquarePlus size={18} stroke={1.5}/>
                        </button>
                    )}
                </span>
            )}
        </td>
    );

    const teamCell = (
        <td className="ttv__td ttv__td--team">
            <Link className="ttv__team" to={path} title={title}>{title}</Link>
            <span className="ttv__matchup" title={`${item.away_team} @ ${item.home_team}`}>{matchup}</span>
        </td>
    );

    // первая линия — тон записи, следующие чередуются
    const base = odd ? 'b' : 'a';
    const other = odd ? 'a' : 'b';

    return (
        <tbody className="ttv__item">
            {lines.length === 0 ? (
                <tr className={`ttv__tr ttv__tr--${base} ttv__tr--first`}>
                    {dateCell}
                    {teamCell}
                    <td className="ttv__td ttv__td--none" colSpan={3}>No lines</td>
                </tr>
            ) : (
                lines.map((t, li) => (
                    <tr
                        key={t.line}
                        className={`ttv__tr ttv__tr--${li === 0 || li % 2 === 0 ? base : other}${li === 0 ? ' ttv__tr--first' : ''}`}
                    >
                        {li === 0 ? dateCell : <td className="ttv__td ttv__td--blank"/>}
                        {li === 0 ? teamCell : <td className="ttv__td ttv__td--blank"/>}
                        <BestCell total={t}/>
                        <AvgCell total={t}/>
                        <PolyCell over={t.polymarket_over_price} under={t.polymarket_under_price}/>
                    </tr>
                ))
            )}
        </tbody>
    );
}

/* ---------- ячейки ---------- */

function BestCell({ total: t }: { total: TotalOddData }) {
    const line = formatLine(t.line);
    return (
        <td className="ttv__td ttv__td--best">
            <span className="ttv__stack">
                <BestRow side="o" line={line} price={t.best_over_price} book={t.best_over_book} link={t.best_over_book_link}/>
                <BestRow side="u" line={line} price={t.best_under_price} book={t.best_under_book} link={t.best_under_book_link}/>
            </span>
        </td>
    );
}

type BestRowProps = { side: 'o' | 'u'; line: string; price: number; book: string; link: string | null };

/** «o147.5 / 1.85 [Book]»; если есть ссылка — бейдж букмекера открывает betslip */
function BestRow({ side, line, price, book, link }: BestRowProps) {
    return (
        <span className="ttv__best">
            <span className="ttv__line">{side}{line}</span>
            <span className="ttv__slash">/</span>
            <span className="ttv__price">{price.toFixed(2)}</span>
            {book && (link
                ? <a className="ttv__book ttv__book--link" href={link} target="_blank" rel="noopener noreferrer"
                     title={`Bet at ${book}`}>{book}</a>
                : <span className="ttv__book" title={book}>{book}</span>)}
        </span>
    );
}

/** «O 1.85» / линия по центру / «U 1.85» */
function AvgCell({ total: t }: { total: TotalOddData }) {
    return (
        <td className="ttv__td ttv__td--avg">
            <span className="ttv__stack ttv__stack--avg">
                <span className="ttv__avg"><span className="ttv__side">O</span><span className="ttv__price ttv__price--strong">{t.avg_over_price.toFixed(2)}</span></span>
                <span className="ttv__avg-line">{formatLine(t.line)}</span>
                <span className="ttv__avg"><span className="ttv__side">U</span><span className="ttv__price ttv__price--strong">{t.avg_under_price.toFixed(2)}</span></span>
            </span>
        </td>
    );
}

function PolyCell({ over, under }: { over?: number | null; under?: number | null }) {
    const v = (p?: number | null) =>
        p == null ? <span className="ttv__dash">–</span> : <span className="ttv__price ttv__price--strong">{p.toFixed(2)}</span>;
    return (
        <td className="ttv__td ttv__td--poly">
            <span className="ttv__stack">
                <span className="ttv__poly">{v(over)}</span>
                <span className="ttv__poly">{v(under)}</span>
            </span>
        </td>
    );
}

/* ---------- форматирование ---------- */

/** «Hobart Hurricanes Women» → «HH-W», «Perth Scorchers» → «PS», «India» → «IND» */
function abbreviate(name: string) {
    const words = name.trim().split(/\s+/).filter(Boolean);
    const women = words.length > 1 && /^women$/i.test(words[words.length - 1]);
    const core = women ? words.slice(0, -1) : words;
    const base = core.length === 1
        ? core[0].slice(0, 3).toUpperCase()
        : core.map((w) => w[0]).join('').toUpperCase();
    return women ? `${base}-W` : base;
}

/** 147.5 → «147.5», 150 → «150» */
const formatLine = (n: number) => (Number.isInteger(n) ? String(n) : String(+n.toFixed(2)));

/* «11/27 • 12:10PM» в часовом поясе пользователя */
function formatStart(iso: string) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const date = `${d.getMonth() + 1}/${d.getDate()}`;
    const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(' ', '');
    return `${date} • ${time}`;
}
