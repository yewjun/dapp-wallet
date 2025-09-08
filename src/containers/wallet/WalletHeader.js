import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
} from 'react-native';

import Colors from '../../constants/Colors';
import { priceFormat } from '../../utils/Util';
import { NETWORK } from '../../constants/Constants';

const network = require('../../assets/coins/network.png');
const networkBitcoin = require('../../assets/coins/networkBitcoin.png');
const networkEthereum = require('../../assets/coins/networkEthereum.png');
const networkTron = require('../../assets/coins/networkTron.png');
const networkLitecoin = require('../../assets/coins/networkLitecoin.png');

import WalletDao from "../../dao/WalletDao";
import AddressDao from "../../dao/AddressDao";
import TransactionDao from "../../dao/TransactionDao";
import CoinDao from "../../dao/CoinDao";
import NetworkDao from "../../dao/NetworkDao";
import Styles from '../../constants/Styles';
import WalletRefresh from './WalletRefresh';

const COIN_NETWORK = [
    // { name: '', image: network },
    { id: 1, name: 'BTC', image: networkBitcoin },
    { id: 2, name: 'ETH', image: networkEthereum },
    { id: 3, name: 'TRX', image: networkTron },
    { id: 4, name: 'BTC', image: networkBitcoin },
    { id: 5, name: 'ETH', image: networkEthereum },
    { id: 6, name: 'TRX', image: networkTron },
]


class WalletHeader extends Component {
    constructor(props){
        super(props);
        this.state = {
            allNetworks: [],
        }
    }

    componentDidMount() {
        this.getAllNetworks()
    }

    async getAllNetworks() {
        // let addressDao = new AddressDao();
        // let transactionDao = new TransactionDao();
        // let walletDao = new WalletDao();
        // let coinDao = new CoinDao();
        let isTestnet = global.isTestnet;
        let networkDao = global.dao[NETWORK];
        let networks = await networkDao.getAll();
        let correctNetwork = networks.filter(network => 
            isTestnet ? network.name.includes('Testnet') : !network.name.includes('Testnet'))

        let allNetworks = COIN_NETWORK.filter(avail_network => { 
            return correctNetwork.find(support_network => {
                return avail_network.id === support_network.id}
            )}
        );

        this.setState({allNetworks})
    }

    render() {
        const {allNetworks} = this.state;
        return (
            <View style={styles.container}>
                <View style={styles.titleContainer}>
                    <Text style={styles.text}>BOCT VALUE</Text>
                    <Text style={styles.text}>USD</Text>
                </View>
                <Text style={styles.price}>{priceFormat(this.props.total, 2, ',', '.')}</Text>
                <Text style={{fontSize: Styles.fs14}}>NETWORKS</Text>

                <View style={styles.networkContainer}>
                    {Boolean(allNetworks.length) && allNetworks.map((network, index) => {
                        let isSelected = network.id === this.props.selectedNetworkId;
                        //TODO: Remove
                        {/* let disabled = network.name !== "BTC"; */}
                        return (
                            <TouchableOpacity 
                                // disabled={disabled}
                                style={[styles.symbolContainer, {borderColor: isSelected?Colors.primaryLighter:Colors.transparent}]}
                                key={`${network}${index}`}
                                onPress={() => { if (this.props.onPress) this.props.onPress(network.id) }}>
                                <Image source={network.image} style={[styles.symbol, {opacity: isSelected?1:0.5}]} />
                            </TouchableOpacity>
                        )
                    })}
                </View>
                <View style={{height: Styles.h8}}/>
                <WalletRefresh 
                    onRefresh={this.props.onRefresh}
                    refreshing={this.props.refreshing}
                />
            </View>
        )
    }
}

const styles = StyleSheet.create({
    container: {
        marginHorizontal: Styles.w20,
        marginTop: Styles.w20,
    },
    titleContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    },
    text: {
        fontSize: Styles.fs14,
        color: Colors.primary,
        marginBottom: Styles.h6
    },
    price: {
        textAlign: 'center',
        fontSize: Styles.fs30,
        margin: Styles.w6
    },
    networkContainer: {
        flexDirection: 'row',
        marginHorizontal: Styles.w10,
        marginTop: Styles.w10,
    },
    symbolContainer: {
        borderWidth: 4, 
        borderColor: Colors.primaryLighter, 
        marginVertical: Styles.h6, 
        marginRight: Styles.w16,
        borderRadius: 80,
    },
    symbol: {
        height: Styles.w44,
        width: Styles.w44,
    },
})

export default WalletHeader;