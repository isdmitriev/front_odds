import { Fragment, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { IconStar, IconSquarePlus } from '@tabler/icons-react';
import './main-odds-view.css';

/* Модель с бэка (MainOddsData). Если тип уже описан у тебя — импортируй свой. */
export interface MainOddsData {
    fixture_id: string;
    home_team: string;
    away_team: string;
    event_name: string;
    start_time: string; // ISO
    home_max_price: number;
    away_max_price: number;
    home_avg_price: number;
    away_avg_price: number;
    home_max_book: string;
    away_max_book: string;
    home_max_link?: string | null;
    away_max_link?: string | null;
    polymarket_home_price?: number | null;
    polymarket_away_price?: number | null;
    table_name?: string | null;
}

type Props = {
    games: MainOddsData[];
    /** Путь по клику на команду. Поменяй под свой роут. */
    getOddsPath?: (fixtureId: string, tableName?: string | null) => string;
    /** Если переданы — под датой появляются звёздочка и плюс */
    onFavorite?: (game: MainOddsData) => void;
    onAdd?: (game: MainOddsData) => void;
    emptyText?: string;
};

// Читается так: useParams<{ fixture_id }>() и searchParams.get('table_name')
const defaultOddsPath = (fixtureId: string, tableName?: string | null) =>
    `/odds/event-odds/${encodeURIComponent(fixtureId)}` +
    (tableName ? `?table_name=${encodeURIComponent(tableName)}` : '');

export default function MainOddsView({
    games,
    getOddsPath = defaultOddsPath,
    onFavorite,
    onAdd,
    emptyText = 'No games',
}: Props) {
    const sorted = useMemo(
        () => [...games].sort((a, b) => Date.parse(a.start_time) - Date.parse(b.start_time)),
        [games],
    );

    if (!sorted.length) return <div className="mo__empty">{emptyText}</div>;

    return (
        <div className="mo">
            <div className="mo__scroll">
                <table className="mo__table">
                    <thead>
                        <tr>
                            <th className="mo__th mo__th--date" scope="col"><span className="mo__sr">Start</span></th>
                            <th className="mo__th mo__th--num" scope="col">#</th>
                            <th className="mo__th mo__th--team" scope="col">Team</th>
                            <th className="mo__th mo__th--odds" scope="col">Best odds</th>
                            <th className="mo__th mo__th--odds" scope="col">Avg odds</th>
                            <th className="mo__th mo__th--odds" scope="col">Polymarket</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sorted.map((g, i) => {
                            const zebra = i % 2 === 0 ? 'mo__tr--a' : 'mo__tr--b';
                            const path = getOddsPath(g.fixture_id, g.table_name);
                            return (
                                <Fragment key={g.fixture_id}>
                                    {/* хозяева */}
                                    <tr className={`mo__tr ${zebra} mo__tr--first`}>
                                        <td className="mo__td mo__td--date" rowSpan={2}>
                                            <span className="mo__date">{formatStart(g.start_time)}</span>
                                            {(onFavorite || onAdd) && (
                                                <span className="mo__actions">
                                                    {onFavorite && (
                                                        <button type="button" className="mo__icon-btn" title="Add to favorites"
                                                                aria-label="Add to favorites" onClick={() => onFavorite(g)}>
                                                            <IconStar size={18} stroke={1.5}/>
                                                        </button>
                                                    )}
                                                    {onAdd && (
                                                        <button type="button" className="mo__icon-btn" title="Add"
                                                                aria-label="Add" onClick={() => onAdd(g)}>
                                                            <IconSquarePlus size={18} stroke={1.5}/>
                                                        </button>
                                                    )}
                                                </span>
                                            )}
                                        </td>
                                        <td className="mo__td mo__td--num" rowSpan={2}>{i + 1}</td>
                                        <TeamCell name={g.home_team} to={path}/>
                                        <BestCell price={g.home_max_price} book={g.home_max_book} link={g.home_max_link}/>
                                        <PriceCell price={g.home_avg_price} strong/>
                                        <PriceCell price={g.polymarket_home_price}/>
                                    </tr>
                                    {/* гости */}
                                    <tr className={`mo__tr ${zebra}`}>
                                        <TeamCell name={g.away_team} to={path}/>
                                        <BestCell price={g.away_max_price} book={g.away_max_book} link={g.away_max_link}/>
                                        <PriceCell price={g.away_avg_price} strong/>
                                        <PriceCell price={g.polymarket_away_price}/>
                                    </tr>
                                </Fragment>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

/* ---------- ячейки ---------- */

function TeamCell({ name, to }: { name: string; to: string }) {
    return (
        <td className="mo__td mo__td--team">
            <Link className="mo__team" to={to} title={name}>{name}</Link>
        </td>
    );
}

/** Лучшая цена + название букмекера; если есть betslip — букмекер становится ссылкой */
function BestCell({ price, book, link }: { price: number; book: string; link?: string | null }) {
    return (
        <td className="mo__td mo__td--odds mo__td--best">
            <span className="mo__best">
                <span className="mo__price mo__price--muted">{price.toFixed(2)}</span>
                {book && (link
                    ? <a className="mo__book mo__book--link" href={link} target="_blank" rel="noopener noreferrer"
                         title={`Bet at ${book}`}>{book}</a>
                    : <span className="mo__book" title={book}>{book}</span>)}
            </span>
        </td>
    );
}

function PriceCell({ price, strong }: { price?: number | null; strong?: boolean }) {
    return (
        <td className="mo__td mo__td--odds">
            {price == null
                ? <span className="mo__dash">–</span>
                : <span className={strong ? 'mo__price mo__price--strong' : 'mo__price'}>{price.toFixed(2)}</span>}
        </td>
    );
}

/* «11/10 • 10:10AM» в часовом поясе пользователя */
function formatStart(iso: string) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const date = `${d.getMonth() + 1}/${d.getDate()}`;
    const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(' ', '');
    return `${date} • ${time}`;
}
