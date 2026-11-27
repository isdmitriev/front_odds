import React, { useEffect } from "react";
import { observer } from "mobx-react-lite";
import { useParams } from "react-router-dom";
import {middleStore} from "../../../common/store/MiddleBetStore";
import MiddleBetLines from "./MiddleBetLines";

const MiddlebetViewPanel = observer(() => {
    const { id } = useParams<{ id: string }>();

    // Зависим от id, а не от объекта: при обновлении списка объект меняется
    useEffect(() => {
        void middleStore.loadMiddleDetails(id);
    }, [id]);

    const store = middleStore;
    const middlebet = store.getMiddleById(id);
    // Пока линии не для этого id — показываем скелетон
    const loading = store.linesLoading || store.linesLoadedFor !== (id ?? null);

    return (
        <MiddleBetLines
            middle={middlebet}
            line1={store.selected_bet_line1}
            line2={store.selected_bet_line2}
            loading={loading}
            error={store.linesError}
        />
    );
});

export default MiddlebetViewPanel;
