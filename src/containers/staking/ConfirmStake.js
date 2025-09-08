import React, { Component, setState } from 'react';
import {
    View,
    StyleSheet,
    Image,
    Text,
    TouchableOpacity,
    TextInput,
    FlatList
} from 'react-native';

import AppContainer from '../../components/common/AppContainer';
import Colors from '../../constants/Colors';
import Slider from '../../components/slider'
import WalletButton from '../../components/button/WalletButton'
import AlertUtil from '../../utils/AlertUtil';
import Styles from '../../constants/Styles';

const ALGO = require('../../assets/staking/algo.png');
const TOMO = require('../../assets/staking/tomo.png');
const KNC = require('../../assets/staking/knc.png');
const KOMODO = require('../../assets/staking/komodo.png');
const algoInput = require('../../assets/staking/algoInput.png');

class ConfirmStake extends Component {
    constructor(props) {
        super(props);
        this.state = {
        }
    }
    _renderHeader() {
        return (
            <View style={styles.container}>
                <Slider />

                <View style={[styles.stakeContainer, { marginTop: Styles.h20 }]}>
                    <View style={styles.row}>
                        <View style={styles.description}>
                            <Image source={ALGO} style={{ margin: Styles.w10 }} />
                            <Text style={{ fontSize: Styles.fs20, fontWeight: 'bold' }}>ALGO</Text>
                        </View>
                        <View style={styles.description}>
                            <Text>Estimated APY</Text>
                            <Text style={styles.percentage}>{this.props.percentage}</Text>
                            <Text>Total Staking</Text>
                            <Text>{this.props.totalStaking}</Text>
                        </View>
                    </View>

                    <View style={{ paddingHorizontal: Styles.w20, paddingVertical: Styles.h10 }}>
                        <Text>Amount</Text>
                        <View style={styles.sectionStyle}>
                            <Image
                                source={algoInput}
                                style={styles.imageStyle}
                            />
                            <TextInput
                                style={{ flex: 1, padding: 0 }}
                                placeholder="Please enter the amount"
                                underlineColorAndroid="transparent"
                            />
                            <Text style={{ marginHorizontal: Styles.w10, color: Colors.black50 }}>MAX</Text>
                        </View>
                        <Text style={{ fontSize: Styles.fs12, color: Colors.black70 }}>Available amount : 00.0000 ALGO</Text>

                        <WalletButton
                            title="Confirm Stake"
                            containerStyle={{ marginTop: Styles.w30}}
                            onPress={() => {AlertUtil.showAttention('Coming Soon')}}
                        // onPress={() => { NavigationService.navigate('RecoveryPhrase') }}
                        // onPress={this.handleValidation}
                        />
                    </View>
                </View>

                <View style={styles.stakeContainer}>
                    <View style={styles.secondRow}>
                        <View style={styles.description}>
                            <Image source={TOMO} style={{ margin: Styles.w10 }} />
                            <Text style={{ fontSize: Styles.fs20, fontWeight: 'bold' }}>TOMO</Text>
                        </View>
                        <View style={styles.description}>
                            <Text>Estimated APY</Text>
                            <Text style={styles.percentage}>{this.props.percentage}</Text>
                            <Text>Total Staking</Text>
                            <Text>{this.props.totalStaking}</Text>
                        </View>
                    </View>
                    <WalletButton
                        title="Stake Now"
                        containerStyle={{ backgroundColor: '#F0F3F5' }}
                        titleStyle={{ color: 'black' }}
                        onPress={() => {AlertUtil.showAttention('Coming Soon')}}
                    // onPress={() => { NavigationService.navigate('RecoveryPhrase') }}
                    // onPress={this.handleValidation}
                    />

                </View>

            </View>

        )
    }

    render() {
        return (
            <AppContainer
                enableToolbar={true}
                enableHeader={true}
                enableBack={true}
                toolbarTitle={"Staking"}
            >

                <FlatList
                    ListHeaderComponent={this._renderHeader()}
                    keyExtractor={(item, index) => `${item}${index}`.toString()}
                />

            </AppContainer>
        )
    }
}



const styles = StyleSheet.create({

    container: {
        flex: 1,
        margin: Styles.w20
    },

    stakeContainer: {
        marginVertical: Styles.h10,
        backgroundColor: Colors.white,
        borderRadius: 10,
        padding: Styles.w10,
        shadowColor: 'rgb(150, 150, 150)',
        shadowOffset: { width: 1, height: 1 },
        shadowOpacity: 2,
        shadowRadius: 2,
        elevation: 2,
    },

    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-evenly',
        borderBottomWidth: 2,
        borderBottomColor: Colors.black40,

    },

    description: {
        alignItems: 'center',
        margin: Styles.w6,
        alignItems: 'center',
        flex: 1,
    },


    percentage: {
        fontSize: Styles.fs30,
        color: Colors.tiffanyBlue
    },

    sectionStyle: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderWidth: 0.6,
        borderColor: '#000',
        borderRadius: 6,
        marginVertical: 10,
    },

    imageStyle: {
        padding: Styles.w10,
        margin: Styles.w10,
        height: Styles.w26,
        width: Styles.w26,
        resizeMode: 'stretch',
        alignItems: 'center',
    },

    secondRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-evenly',

    }


})

export default ConfirmStake;