import * as Tabs from '@radix-ui/react-tabs';
import './RadixTabs.css'
import OddsView from "./oddsView";
import BestOddsView from "./bestOdds/bestOddsView";
import FixturesView from "./odds/FixturesView";
export function RadixTabs() {
    return (
        <Tabs.Root defaultValue="tab1" className="tabs">
            <Tabs.List className="tabs__list" aria-label="odds">
                <Tabs.Trigger className="tabs__trigger" value="tab1">all odds</Tabs.Trigger>
                <Tabs.Trigger className="tabs__trigger" value="tab2">best odds</Tabs.Trigger>
                <Tabs.Trigger className="tabs__trigger" value="tab3">games</Tabs.Trigger>

            </Tabs.List>

            <Tabs.Content value="tab1">
                <OddsView />
            </Tabs.Content>
            <Tabs.Content value="tab2">
                <BestOddsView />
            </Tabs.Content>
            <Tabs.Content value="tab3">
                <FixturesView />
            </Tabs.Content>
        </Tabs.Root>
    );
}