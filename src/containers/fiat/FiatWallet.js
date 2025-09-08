import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import { connect } from 'react-redux';
import * as Animatable from 'react-native-animatable';
import moment from 'moment';

import Actions from '../../actions';
import AppContainer from '../../components/common/AppContainer';
import CoinCardSecond from '../../components/cardView/CoinCardSecond';
import BuyCryptoView from './BuyCryptoView';
import IconTitleButton from '../../components/button/IconTitleButton';
import NavigationService from '../../navigator/NavigationService';
import Colors from '../../constants/Colors';
import AlertUtil from '../../utils/AlertUtil';
import Styles from '../../constants/Styles';

const walletBitcoin = require('../../assets/wallet/walletBitcoin.png');
const buyCrypto = require('../../assets/wallet/buyCrypto.png');
const sellCrypto = require('../../assets/wallet/sellCrypto.png');
const exchangeCrypto = require('../../assets/buyCrypto/exchangeCrypto.png');
const deposit = require('../../assets/wallet/deposit.png');
const withdraw = require('../../assets/wallet/withdraw.png');
const swap = require('../../assets/wallet/swap.png');

class FiatWallet extends Component {

    constructor(props) {
        super(props);
        this.state = {
            kycStatus: '',
            buyCryptoEnabled: false,
            sellCryptoEnabled: false,
        }
    }

    componentDidMount() {
        this.props.onKycStatus();
    }

    componentDidUpdate(prevProps) {
        const { getKycStatusData } = this.props;

        if (prevProps.getKycStatusData.isLoading && !getKycStatusData.isLoading) {
            const { data } = getKycStatusData;
            if (data && data.length != 0) {
                console.log("data: ", data)
                this.setState({ kycStatus: data.kyc_status })
            }
            this.setState({ showLoading: false })
        }

    }

    _renderTransaction = ({ item, index }) => {
        return (
            <TouchableOpacity
                style={{ marginHorizontal: 14, marginVertical: 2, flexDirection: 'row', padding: 6, backgroundColor: Colors.blue20, borderRadius: 6 }}>
                <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', paddingBottom: 4 }}>
                        <Text>{moment(item.dateTime).format('DD/MM/YYYY')}</Text>
                        <Text style={{ marginLeft: 8 }}>{moment(item.dateTime).format('HH:mm:ss')}</Text>
                    </View>
                    <Text style={{ color: Colors.primaryDark }}>Address: - </Text>
                </View>

                <View style={{ flex: 0.6, alignItems: 'flex-end' }}>
                    <Text>{item.action.toUpperCase()}</Text>
                    <Text>{item.amount + ' ' + data.symbol}</Text>
                </View>
            </TouchableOpacity>
        )
    }

    onActionPress = (action) => {
        const { kycStatus } = this.state;

        if (kycStatus === "approved") {
            // NavigationService.navigate(action);
            AlertUtil.showAttention('Coming Soon');
        } else if (kycStatus === "pending") {
            AlertUtil.showAttention("Your KYC is pending for approval.");
        } else {
            NavigationService.navigate('FiatKyc')
        }

    }

    onKycStatusPress() {
        let onPress = null;
        const { kycStatus } = this.state;

        if (kycStatus === "not_submit" || kycStatus === "rejected") {
            onPress = () => {
                NavigationService.navigate('FiatKyc');
            }
        } else if (kycStatus === "pending") {
            onPress = () => {
                AlertUtil.showAttention("Your KYC is pending for approval.")
            }
        }
        return onPress;
    }



    render() {
        const { kycStatus } = this.state;
        return (
            <AppContainer
                enableToolbar
                toolbarTitle="Fiat"
                kycStatus={`${kycStatus}`.replace("_", " ")}
                onKycStatusPress={this.onKycStatusPress()}
                enableScroll>

                <View style={styles.container}>
                    <CoinCardSecond
                        image={walletBitcoin}
                        coinName="USD"
                        price="000,0000.00"
                        priceUsd="$ 000.00"
                    />

                    <View style={styles.buttonContainer}>
                        <IconTitleButton
                            title={'Deposit'}
                            icon={deposit}
                            backgroundColor={Colors.green}
                            onPress={() => NavigationService.navigate('FiatDeposit')}
                        />
                        <IconTitleButton
                            title={'Withdraw'}
                            icon={withdraw}
                            backgroundColor={Colors.gray}
                            // backgroundColor={Colors.purple}
                            onPress={() => { NavigationService.navigate('FiatWithdraw') }}
                        // onPress={() => { this.onActionPress('Withdraw') }}
                        />
                        <IconTitleButton
                            title={'Swap'}
                            icon={swap}
                            backgroundColor={Colors.gray}
                        // backgroundColor={Colors.orange}
                        // onPress={() => { AlertUtil.showAttention('Coming Soon') }}
                        />
                        <IconTitleButton
                            title={'Buy Crypto'}
                            icon={buyCrypto}
                            backgroundColor={Colors.tiffanyBlue}
                            backgroundColor={Colors.gray}
                        // onPress={() => { AlertUtil.showAttention('Coming Soon') }}
                        // onPress={() => { this.onActionPress('buyCrypto') }}
                        />
                    </View>

                    <View style={{ marginBottom: Styles.h10, borderBottomWidth: 1, borderBottomColor: Colors.black20 }} />

                    {!this.state.buyCryptoEnabled && !this.state.sellCryptoEnabled &&
                        <Animatable.View style={{ flex: 1 }} animation={'fadeInUp'}>
                            <Text style={{ color: Colors.primaryDark, fontSize: Styles.fs18, fontWeight: '500', marginBottom: Styles.h10 }}>TRANSACTION</Text>
                            {/* <FlatList
                        renderItem={this._renderTransaction}
                        data={transactions}
                        showsVerticalScrollIndicator={false}
                        style={{ paddingVertical: 8 }}
                        keyExtractor={(item, index) => `${item}${index}`.toString()} 
                    /> */}
                            {/* <TouchableOpacity
                        style={{ marginVertical: 2, flexDirection: 'row', padding: 6, backgroundColor: Colors.blue20, borderRadius: 6 }}>
                        <View style={{ flex: 1 }}>
                            <View style={{ flexDirection: 'row', paddingBottom: 4 }}>
                                <Text>DD:MM:YY</Text>
                                <Text style={{ marginLeft: 8 }}>00:28:88</Text>
                            </View>
                            <Text style={{ color: Colors.primaryDark }}>Address: - </Text>
                        </View>

                        <View style={{ flex: 0.6, alignItems: 'flex-end' }}>
                            <Text>Deposit</Text>
                            <Text>0.023 BTC</Text>
                        </View>
                    </TouchableOpacity> */}
                        </Animatable.View>
                    }

                    {this.state.buyCryptoEnabled && !this.state.sellCryptoEnabled &&
                        <Animatable.View style={{ flex: 1 }} animation={'fadeInUp'}>
                            <Text style={{ color: Colors.tiffanyBlue, fontSize: Styles.fs18, fontWeight: '500' }}>BUY CRYPTO</Text>
                            <Text style={{ color: Colors.black30, marginBottom: Styles.h10 }}>Select Bank/Card Payment</Text>
                            <BuyCryptoView />
                        </Animatable.View>
                    }
                </View>
            </AppContainer>
        )
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        marginHorizontal: Styles.w20,
        marginTop: Styles.h20,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        marginVertical: Styles.w10,
    },
    imgContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: Styles.w8,
    },
    title: {
        fontSize: Styles.fs14,
        color: Colors.black70,
        marginVertical: Styles.w5
    },

})

const mapStateToProps = store => ({
    getUserTokenData: Actions.getUserToken(store),
    getKycStatusData: Actions.getKycStatus(store),
    getLoginRegisterData: Actions.getLoginRegister(store),
});

const mapDispatchToProps = {
    onKycStatus: Actions.kycStatus,
    onResetUserToken: Actions.resetUserToken,
};

export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(FiatWallet);

