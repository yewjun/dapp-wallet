import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
} from 'react-native';

import AppContainer from '../../components/common/AppContainer';
import CardBackground from '../../components/common/CardBackground';
import Colors from '../../constants/Colors';
import WalletButton from '../../components/button/WalletButton'
import AlertUtil from '../../utils/AlertUtil';
import Styles from '../../constants/Styles';
import FormInput from '../../components/input/FormInput';

const walletBitcoin = require('../../assets/wallet/walletBitcoin.png');
const swapVertical = require('../../assets/wallet/swapVertical.png');
const ethereum = require('../../assets/wallet/ethereum.png');

class Swap extends Component {

    render() {
        return (
            <AppContainer
                enableToolbar
                enableBack
                enableScroll
                toolbarTitle="Swap">

                <CardBackground>
                    <View style={styles.swapContainer}>
                        <View style={{ marginRight: Styles.w16 }}>
                            <Image source={walletBitcoin} style={styles.img} resizeMode='contain'/>
                            <Image source={swapVertical} style={styles.img} resizeMode='contain'/>
                            <Image source={ethereum} style={styles.img} resizeMode='contain'/>
                        </View>

                        <View style={styles.col}>
                            <View style={styles.inputSwapContainer}>
                                <TouchableOpacity disabled={true} 
                                    style={styles.coinDescription}>
                                    <View>
                                        <Text style={styles.coinName}>Bitcoin</Text>
                                        <Text style={styles.coinBalance}>$000.0000</Text>
                                    </View>
                                    {/* TODO: Undo */}
                                    {/* <Image source={dropDown} style={styles.img} /> */}
                                </TouchableOpacity>

                                <FormInput
                                    placeholder={"Amount"}
                                    subValue={'BTC'}
                                    actionText={'MAX'}
                                    disabled
                                />
                                <Text style={{fontSize: Styles.fs14}}>Balance: - </Text>
                            </View>

                            <View style={styles.inputSwapContainer}>
                                <TouchableOpacity disabled={true}
                                    style={[styles.coinDescription, { marginTop: Styles.h28 }]}>
                                    <View>
                                        <Text style={styles.coinName}>Ethereum</Text>
                                        <Text style={styles.coinBalance}>$000.0000</Text>
                                    </View>
                                    {/* TODO: Undo */}
                                    {/* <Image source={dropDown} style={styles.img} /> */}
                                </TouchableOpacity>
                            </View>
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                                <Text style={{fontSize: Styles.fs14}}>Display Amount</Text>
                                <Text style={{ marginHorizontal: Styles.w8, fontSize: Styles.fs14}}>ETH</Text>
                            </View>
                        </View>
                    </View>
                    <View style={styles.descriptionContainer}>
                        <Text style={{fontSize: Styles.fs14}}>RATE  : 1 BTC = 0.0000 ETH</Text>
                        <Text style={{fontSize: Styles.fs14}}>SWAP : 1 BTC to receive ≈ 00 ETH</Text>
                    </View>

                    <WalletButton
                        title="Swap"
                        onPress={() => {AlertUtil.showAttention("Function under development")}}
                    // onPress={() => { NavigationService.navigate('RecoveryPhrase') }}
                    // onPress={this.handleValidation}
                    />
                </CardBackground>
            </AppContainer>
        )
    }
}



const styles = StyleSheet.create({

    container: {
        flex: 1,
        justifyContent: 'space-between',

        position: 'relative',
        backgroundColor: 'white',
        borderRadius: 24,
        shadowColor: 'rgb(150, 150, 150)',
        shadowOffset: { width: 1, height: 1 },
        shadowOpacity: 1,
        shadowRadius: 2,
        elevation: 8,
        padding: Styles.w24,
        marginHorizontal: Styles.w12,
        marginTop: Styles.h12
    },
    img: {
        margin: Styles.w6,
        width: Styles.w40,
    },
    icon:{
        width: Styles.w24,
    },
    swapContainer: {
        flexDirection: 'row',
    },
    col: {
        flex: 1,
        justifyContent: 'space-between'
    },
    coinDescription: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    input: {
        borderColor: Colors.black20,
        borderWidth: 1,
        borderRadius: 6,
        minWidth: Styles.w220,
        paddingHorizontal: Styles.w10,
        paddingVertical: Styles.h6,
        marginVertical: Styles.h6
    },
    inputSwapContainer: {
        marginBottom: Styles.h20
    },
    coinName: {
        fontSize: Styles.fs18,
        fontWeight: '700'
    },
    coinBalance:{
        fontSize: Styles.f14,
    },
    descriptionContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
})

export default Swap;