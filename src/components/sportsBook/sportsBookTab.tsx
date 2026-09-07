import * as Tabs from '@radix-ui/react-tabs';
import './RadixTabs.css'
import OddsView from "./oddsView";
import BestOddsView from "./bestOdds/bestOddsView";

import BetBuilderView from "./betBuilder/BetBuilderForm";
import BestUpcomingBetsView from "./bestOddsUpcoming/BestUpcomingBetsView";
import TeamsView from "./teams/TeamsView";
import GamesView from "./games/GamesView";
import BestPlayersBetsView from "./bestPlayersOdds/BestPlayersBetsView";

export function RadixTabs() {
    return (
        <Tabs.Root defaultValue="tab1" className="tabs">
            <Tabs.List className="tabs__list" aria-label="odds">
                <Tabs.Trigger className="tabs__trigger" value="tab1">all odds</Tabs.Trigger>
                <Tabs.Trigger className="tabs__trigger" value="tab2">best odds</Tabs.Trigger>
                <Tabs.Trigger className="tabs__trigger" value="tab3">games</Tabs.Trigger>
                <Tabs.Trigger className="tabs__trigger" value="tab4">bet builder</Tabs.Trigger>
                <Tabs.Trigger className="tabs__trigger" value="tab5">best odds(upcoming)</Tabs.Trigger>
                <Tabs.Trigger className="tabs__trigger" value="tab6">teams</Tabs.Trigger>
                <Tabs.Trigger className="tabs__trigger" value="tab7">best odds(players)</Tabs.Trigger>

            </Tabs.List>

            <Tabs.Content value="tab1">
                <OddsView/>
            </Tabs.Content>
            <Tabs.Content value="tab2">
                <BestOddsView/>
            </Tabs.Content>
            <Tabs.Content value="tab3">
                <GamesView/>
            </Tabs.Content>
            <Tabs.Content value="tab4">
                <BetBuilderView/>
            </Tabs.Content>
            <Tabs.Content value="tab5">
                <BestUpcomingBetsView/>
            </Tabs.Content>
            <Tabs.Content value="tab6">
                <TeamsView/>
            </Tabs.Content>
            <Tabs.Content value="tab7">
                <BestPlayersBetsView/>
            </Tabs.Content>
        </Tabs.Root>
    );
}