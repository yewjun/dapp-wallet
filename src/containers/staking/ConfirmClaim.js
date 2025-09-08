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

const ALGO = require('../../assets/staking/algo.png');
const TOMO = require('../../assets/staking/tomo.png');
const KNC = require('../../assets/staking/knc.png');
const KOMODO = require('../../assets/staking/komodo.png');
const algoInput = require('../../assets/staking/algoInput.png');

class ConfirmClaim extends Component {

    _renderHeader() {
        return (
            <View style={styles.container}>
                <Slider />

                <View style={[styles.stakeContainer, { marginTop: 20 }]}>
                    <View style={styles.row}>
                        <View style={styles.description}>
                            <Image source={ALGO} style={{ margin: 10 }} />
                            <Text style={{ fontSize: 20, fontWeight: 'bold' }}>ALGO</Text>
                        </View>
                        <View style={styles.description}>
                            <Text>Estimated APY</Text>
                            <Text style={styles.percentage}>{this.props.percentage}</Text>
                            <Text>Total Staking</Text>
                            <Text>{this.props.totalStaking}</Text>
                        </View>
                    </View>

                    <View style={{ paddingHorizontal: 20, paddingVertical: 10 }}>
                        <Text>Amount</Text>
                        <View style={styles.sectionStyle}>
                            <Image
                                source={algoInput}
                                style={styles.imageStyle}
                            />
                            <TextInput
                                style={{ flex: 1 }}
                                placeholder="Please enter the amount"
                                underlineColorAndroid="transparent"
                            />
                            <Text style={{ marginHorizontal: 10, color: Colors.black50 }}>MAX</Text>
                        </View>
                        <Text>Available amount : 00.0000 ALGO</Text>

                        <WalletButton
                            title="Confirm Claim"
                            containerStyle={{ marginTop: 30, height: 36 }}
                            onPress={() => {AlertUtil.showAttention('Coming Soon')}}
                        // onPress={() => { NavigationService.navigate('RecoveryPhrase') }}
                        // onPress={this.handleValidation}
                        />
                    </View>
                </View>

                <View style={styles.stakeContainer}>
                    <View style={styles.secondRow}>
                        <View style={styles.description}>
                            <Image source={TOMO} style={{ margin: 10 }} />
                            <Text style={{ fontSize: 20, fontWeight: 'bold' }}>TOMO</Text>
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
                        containerStyle={{ height: 36, backgroundColor: '#F0F3F5' }}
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
                enableBack={true}
                enableHeader={true}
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
        margin: 20
    },

    stakeContainer: {
        marginVertical: 10,
        backgroundColor: Colors.white,
        borderRadius: 10,
        padding: 10,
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
        margin: 6,
        height: 100,
        alignItems: 'center',
        flex: 1,
    },


    percentage: {
        fontSize: 30,
        color: Colors.tiffanyBlue
    },

    sectionStyle: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderWidth: 0.6,
        borderColor: '#000',
        height: 40,
        borderRadius: 6,
        marginVertical: 10,
    },

    imageStyle: {
        padding: 10,
        margin: 10,
        height: 26,
        width: 26,
        resizeMode: 'stretch',
        alignItems: 'center',
    },

    secondRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-evenly',

    }


})

export default ConfirmClaim;