import OddsDataResponse from "../../common/odds/OddsDataResponse";
import MainOddsView from "./MainOddsView/MainOddsView";
import TotalsOddsView from "./TotalOddsView/TotalsOddsView";

interface Props {
    odds: OddsDataResponse | null; // Разрешаем null, если данных еще нет
}

export default function OddsViewPanel({ odds }: Props) {
    // Если данные еще не загружены, ничего не рендерим или показываем заглушку
    if (!odds) {
        return <div>no data</div>;
    }

    if (odds.market_type === "main_odds") {
        return (
            <div>
                <MainOddsView games={odds.main_odds ?? []} />
            </div>
        );
        
    }
    if (odds.market_type === "totals") {
        return(<div>
            <TotalsOddsView games={odds.totals ??[]}/>
        </div>);
        
    }

    // Вместо рекурсии возвращаем null или другой компонент для иных типов рынков
    return (
        <div>
            <p>{odds.market_type}</p>
        </div>
    );
}
