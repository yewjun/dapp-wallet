import React, { Component, setState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    TextInput
} from 'react-native';
import { FlatList } from 'react-native-gesture-handler';

import AppContainer from '../../components/common/AppContainer';
import StakingItemView from './StakingItemView';
import StakingBanner from './StakingBanner';
import NavigationService from '../../navigator/NavigationService';

const STAKING_LIST = [
    {
        title: 'ALGO',
        percentage: '12.00%',
        totalStaking: 0,
        stakePage: "ConfirmStake",
        claimPage: "ConfirmClaim"
    },
    {
        title: 'TOMO',
        percentage: '6.28%',
        totalStaking: 0
    },
    {
        title: 'KNC',
        percentage: '8.30%',
        totalStaking: 0
    },
]

class Staking extends Component {
    _renderItem = ({ item, index }) => {
        return (
            <StakingItemView
                item={item}
            />
        )
    }

    render() {
        return (
            <AppContainer
                enableToolbar={true}
                toolbarTitle="Staking">

                <FlatList
                    ListHeaderComponent={<StakingBanner />}
                    data={STAKING_LIST}
                    renderItem={this._renderItem}
                    keyExtractor={(item, index) => `${item}${index}`.toString()}
                />

            </AppContainer>
        )
    }
}

export default Staking;