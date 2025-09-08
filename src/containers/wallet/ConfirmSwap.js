import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    TextInput
} from 'react-native';

import AppContainer from '../../components/common/AppContainer';
import Colors from '../../constants/Colors';
import WalletButton from '../../components/button/WalletButton'
import CardBody from '../../components/cardView/CardBody';

const walletBitcoin = require('../../assets/wallet/walletBitcoin.png');
const swapVertical = require('../../assets/wallet/swapVertical.png');
const ethereum = require('../../assets/wallet/ethereum.png');
const dropDown = require('../../assets/button/dropDown.png');

class ConfirmSwap extends Component {

    render() {
        return (
            <AppContainer
                enableToolbar={false}
                enableHeader={true}
                title="Wallet"
                colorTitle={Colors.white50}
            >

                <CardBody
                    title="CONFIRM YOUR SWAP"
                    color={Colors.tiffanyBlue}>
                    <View style={styles.container}>

                        <View style={styles.swapContainer}>

                            <View style={styles.col}>
                                <Image source={walletBitcoin} style={styles.img} />
                                <Image source={swapVertical} style={styles.img} />
                                <Image source={ethereum} style={styles.img} />
                            </View>

                            <View style={styles.col}>
                                <View style={styles.inputSwapContainer}>
                                    <View style={styles.coinDescription}>
                                        <View>
                                            <Text style={styles.coinName}>Bitcoin</Text>
                                            <Text>$000.000</Text>
                                        </View>
                                        <Image source={dropDown} style={styles.img} />
                                    </View>

                                    <TextInput
                                        placeholder="Swap Amount"
                                        style={styles.input}
                                    />

                                    <Text>Balance: -</Text>
                                </View>

                                <View style={styles.inputSwapContainer}>
                                    <View style={styles.coinDescription}>
                                        <View>
                                            <Text style={styles.coinName}>Ethereum</Text>
                                            <Text>$000.000</Text>
                                        </View>
                                        <Image source={dropDown} style={styles.img} />
                                    </View>

                                    <TextInput
                                        placeholder="Swap Amount"
                                        style={styles.input}
                                    />

                                    <Text>Balance: -</Text>

                                </View>
                            </View>
                        </View>


                        <WalletButton
                            title="Confirm Swap"
                        // onPress={() => { NavigationService.navigate('RecoveryPhrase') }}
                        // onPress={this.handleValidation}
                        />
                    </View>
                </CardBody>
            </AppContainer >
        )
    }
}



const styles = StyleSheet.create({

    container: {
        flex: 1,
        justifyContent: 'space-between',
    },

    img: {
        margin: 6
    },

    swapContainer: {
        marginHorizontal: 20,
        marginVertical: 10,
        flexDirection: 'row'
    },

    col: {
        margin: 10
    },

    coinDescription: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    },

    input: {
        borderColor: Colors.black20,
        borderWidth: 1,
        borderRadius: 6,
        minWidth: 220,
        paddingHorizontal: 10,
        paddingVertical: 6,
        marginVertical: 6
    },

    inputSwapContainer: {
        marginBottom: 20
    },

    coinName: {
        fontSize: 20
    },

})

export default ConfirmSwap;