import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
} from 'react-native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faCaretDown } from '@fortawesome/free-solid-svg-icons';
import moment from 'moment';

import AppContainer from '../../components/common/AppContainer';
import Colors from '../../constants/Colors';
import CoinCardSecond from '../../components/cardView/CoinCardSecond';
import IconTitleButton from '../../components/button/IconTitleButton';
import TransactionItemView from './TransactionItemView';
import AddressSelectionView from './AddressSelectionView';
import NavigationService from '../../navigator/NavigationService';
import { TRANSACTION, WALLET, COIN } from '../../constants/Constants';
import { BITCOIN, BITCOIN_TESTNET, ETHEREUM, ETHEREUM_TESTNET, TRON, TRON_TESTNET } from '../../constants/Constants';
import { BTC_MAINNET_EXPLORER, BTC_TESTNET_EXPLORER, ETH_MAINNET_EXPLORER, ETH_TESTNET_EXPLORER, TRON_MAINNET_EXPLORER, TRON_TESTNET_EXPLORER } from '../../constants/Constants';
import { roundDown } from '../../utils/Util';

const deposit = require('../../assets/wallet/deposit.png');
const withdraw = require('../../assets/wallet/withdraw.png');
const swap = require('../../assets/wallet/swap.png');

import Transaction from '../../models/refactor/Transaction';
import Wallet from '../../models/refactor/Wallet';
import Coin from '../../models/refactor/Coin';
import DataAccessObject from '../../dao/DataAccessObject';
import Styles from '../../constants/Styles';


class Coins extends Component {
    constructor(props) {
        super(props);
        console.log("Item: ", this.props.route.params.item);
        // console.log("props: ", this.props)
        this.state = {
            data: this.props.route.params.item ?? null,
            image: '',
            transactions: [],
            link: '',
            selectedAddress: "",
            selectedAddressList: [],
            walletBalance: 0,
            priceInUsd: 0,
            activeAddressId: null
        }
    }

    async componentDidMount() {
        this.getAddresses();

        let link = '';

        switch (this.state.data.networkName.toUpperCase()) {
            case BITCOIN:
            case BITCOIN_TESTNET:
                link = global.isTestnet ? BTC_TESTNET_EXPLORER : BTC_MAINNET_EXPLORER;
                this.setState({ link });
                break;
            case ETHEREUM:
            case ETHEREUM_TESTNET:
                // this.setState({ link: ETH_EXPLORER });
                link = global.isTestnet ? ETH_TESTNET : ETH_MAINNET;
                this.setState({ link });
                break;
            case TRON:
            case TRON_TESTNET:
                link = global.isTestnet ? TRON_TESTNET_EXPLORER : TRON_MAINNET_EXPLORER;
                this.setState({ link });
                break;
            default:
                console.log("no url");
        }
    }

    async getAddresses() {
        const { coinId, networkId } = this.props.route.params.item;

        let walletDao = global.dao[WALLET];
        let walletModel = new Wallet(null, null, coinId)
        let walletData = await walletDao.orConditionalGet(walletModel);


        let walletAddrId = walletData.map(wallet => {
            return wallet.address_id
        })
        let queryAddrId = '';
        walletAddrId.forEach((id, index) => {
            if (index != walletAddrId.length - 1) {
                queryAddrId += `"${id}",`
            } else {
                queryAddrId += `"${id}"`
            }
        })
        let sql = `SELECT * FROM Addresses where id IN (${queryAddrId}) ORDER BY id DESC`;
        let dao = new DataAccessObject();
        let addressList = await dao.executeSql(sql);
        console.log('addrs', addressList)

        let activeAddressId = addressList.length > 0 ? addressList[0].id : null

        if (networkId === 1 || networkId === 4) {
            activeAddressId = null;
        }

        this.setState({
            selectedAddress: addressList.length > 0 ? addressList[0].address : null,
            selectedAddressList: addressList,
        }, () => this.getWalletInfo())
    }

    getWalletInfo() {
        this.getWalletBalance();
        this.getWalletTransaction()
    }

    async getWalletBalance() {
        const { coinId, networkId, usdRate } = this.props.route.params.item;
        const { activeAddressId, data } = this.state;

        let walletBalance = 0;
        let priceInUsd = 0;
        if (networkId === 1 || networkId === 4) {
            walletBalance = data.balance;
            priceInUsd = data.price;
        } else {
            let coinDao = global.dao[COIN];
            let coin = new Coin(null, null, null, networkId)
            let foundCoin = await coinDao.orConditionalGet(coin);

            let walletDao = global.dao[WALLET];
            let walletModel = new Wallet(null, activeAddressId, coinId)
            let walletData = await walletDao.andConditionalGet(walletModel);

            walletBalance = (walletData[0].balance * 1) / (10 ** foundCoin[0].decimal_point)
            priceInUsd = Number(walletBalance) * usdRate
        }

        this.setState({
            walletBalance,
            priceInUsd
        })
    }

    async getWalletTransaction() {
        const { coinId } = this.props.route.params.item;
        const { activeAddressId } = this.state;

        let transactionDao = global.dao[TRANSACTION];
        let coinTrxModel = new Transaction(null, null, null, null, null, null, null, coinId, activeAddressId)
        let transactions = await transactionDao.andConditionalGet(coinTrxModel)
        // let bitcoinService = global.services[BITCOIN_SERVICE];
        // let transactions = await bitcoinService.getTransactions(0, coinId);
        this.setState({ transactions })
    }

    _renderTransaction = ({ item, index }) => {
        const { data, link } = this.state;
        return (
            <TransactionItemView
                item={item}
                data={data}
                link={link}
            />
        )
    }

    _renderActions() {
        const { data, activeAddressId, selectedAddress } = this.state;
        return (
            <View style={{ flexDirection: 'row' }}>
                <IconTitleButton
                    title={'Deposit'}
                    icon={deposit}
                    backgroundColor={Colors.green}
                    onPress={() => NavigationService.navigate('Deposit', { coinData: data, activeAddressId: activeAddressId })}
                />
                <IconTitleButton
                    title={'Withdraw'}
                    icon={withdraw}
                    backgroundColor={Colors.purple}
                    onPress={() => NavigationService.navigate('Withdraw', { coinData: data, activeAddressId: activeAddressId, selectedAddress: selectedAddress, shouldRefresh: (shouldRefresh) => this.props.route.params.shouldRefresh(shouldRefresh) })}
                />
                {/* <IconTitleButton
                    title={'Swap'}
                    icon={swap}
                    // backgroundColor={Colors.orange}
                    backgroundColor={Colors.gray}
                    // onPress={() => NavigationService.navigate('Swap', { coinData: data, symbol: data.symbol })}
                /> */}
            </View>
        )
    }

    _renderTransactionHeader() {
        return (
            <View>
                {this._renderActions()}
                <View style={styles.divider} />
                <Text style={styles.transaction}>TRANSACTION</Text>
            </View>
        )
    }

    onAddressSelected = (selectedAddress) => {
        //TODO: Selected Address
        console.log("SELECTED ADDR", selectedAddress)
        this.setState({
            selectedAddress: selectedAddress.address,
            activeAddressId: selectedAddress.id
        }, () => this.getWalletInfo())
    }

    _renderAddressSelection() {
        const { data } = this.state;
        if (data.networkId !== 1 && data.networkId !== 4) {
            return (
                <AddressSelectionView
                    selectedAddress={{ address: this.state.selectedAddress }} // Selected Address Object
                    onAddressSelected={this.onAddressSelected}
                    addressList={this.state.selectedAddressList} //Address List
                />
            )
        }
        else return null
    }

    render() {
        const { data, transactions, walletBalance, priceInUsd } = this.state;

        return (
            <AppContainer
                enableToolbar={true}
                enableBack={true}
                enableColorToolbar={true}
                toolbarTitle="Wallet"
                colorTitle={Colors.white50}>

                <CoinCardSecond
                    containerStyle={{ marginHorizontal: Styles.w12, marginTop: Styles.w12 }}
                    image={data.colorImage}
                    coinName={data.symbol}
                    price={`${roundDown(walletBalance)}`}
                    symbol={data.symbol}
                    child={this._renderAddressSelection()}
                    priceUsd={priceInUsd.toFixed(2)}
                />

                <FlatList
                    style={{ paddingTop: Styles.w16, borderRadius: 16 }}
                    renderItem={this._renderTransaction}
                    data={transactions}
                    ListHeaderComponent={this._renderTransactionHeader()}
                    showsVerticalScrollIndicator={false}
                    keyExtractor={(item, index) => `${item}${index}`.toString()} />
            </AppContainer>
        )
    }
}

const styles = StyleSheet.create({
    divider: {
        margin: Styles.w14,
        borderBottomWidth: 1,
        borderBottomColor: Colors.blue50,
    },
    transaction: {
        fontSize: Styles.fs18,
        fontWeight: '500',
        paddingHorizontal: Styles.w14,
        paddingBottom: Styles.h4,
        color: Colors.primaryLight
    }
})

export default Coins;