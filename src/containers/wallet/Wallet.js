import React, { Component } from 'react';
import { connect } from 'react-redux';
import Actions from '../../actions';
import {
    View,
    Text,
    FlatList,
    ActivityIndicator,
} from 'react-native';

import AppContainer from '../../components/common/AppContainer';

import WalletItemView from './WalletItemView';
import WalletHeader from './WalletHeader';

import { COIN_DATA } from '../../data/CoinData';
import AlertUtil from '../../utils/AlertUtil';
import NavigationService from '../../navigator/NavigationService';
import { WALLET, COIN, NETWORK, BITCOIN_SERVICE, ETHEREUM_SERVICE, TRON_SERVICE, PIN_TYPE} from '../../constants/Constants';
import { networkInterfaces } from 'os';
import { faSync } from '@fortawesome/free-solid-svg-icons';

import Wallet from '../../models/refactor/Wallet';
import Network from '../../models/refactor/Network';
import Coin from '../../models/refactor/Coin';
import Colors from '../../constants/Colors';
import Styles from '../../constants/Styles';
import AddToken from './AddToken';

// TODO: change the display list to just one network, currently showing all network

const LOADING_PLACEHOLDER = [{isPlaceholder: true}];

class MainWallet extends Component {
    constructor(props) {
        super(props);
        this.state = {
            displayWalletCoin: [],
            walletCoin: {},
            total: 0,
            selectedNetwork: new Network(),
            selectedNetworkId: global.isTestnet ? 4 : 1,

            showLoading: false,
            type: '',
            isLoadingBtcWallet: false,
            isLoadingEthWallet: false,
            isLoadingTrxWallet: false,

            btcRefreshing: false,
            ethRefreshing: false,
            trxRefreshing: false,
        }
        this.onNetworkPress = this.onNetworkPress.bind(this);
    }

    async getCoinsInNetwork(network_id) {
        let coinDao = global.dao[COIN];
        let coin = new Coin(null, null, null, network_id)
        return await coinDao.orConditionalGet(coin);
    }

    async getWalletInCoin(coin_id) {
        let walletDao = global.dao[WALLET];
        let wallet = new Wallet(null, null, coin_id);
        console.log(await walletDao.getAll())
        return await walletDao.orConditionalGet(wallet);
    }

    async getAllWallets(id, name) {
        let walletList = this.state.walletCoin;
        
        let coin_ids = await this.getCoinsInNetwork(id)
        console.log('coin_ids', coin_ids)
        walletList[id] = await Promise.all(
            coin_ids.map(async ({id, network_id, decimal_point, symbol, logo_url}) => {
                let coin_addresses_list = await this.getWalletInCoin(id)
                let balances = coin_addresses_list.reduce((acc, cur) => {
                    return acc + (cur.balance*1);
                }, 0)
                let showBalance = balances / (10 **decimal_point);

                let coinInfo = COIN_DATA.find(data => name.includes(data.name))
                return {
                    symbol,
                    'coinDp': decimal_point,
                    'coinId': id,
                    'networkId': network_id,
                    'networkName': name,
                    'key': coinInfo.key,
                    'balance': showBalance,
                    'price': showBalance,
                    'color': coinInfo.color,
                    'image': coinInfo.image,
                    'logoUrl': logo_url ?? "",
                    'colorImage': coinInfo.colorImage,
                }
            })
        )

        this.props.onWalletList({walletCoin: walletList});
        this.setState({
            walletCoin: walletList,
        })
        return;
    }

    calculateTotal() {
        const { data } = this.props.getAllPairPriceData;
        const { displayWalletCoin } = this.state;
        let newDisplayWalletCoin = [];
        let total = 0;

        if(data.length){
            newDisplayWalletCoin = displayWalletCoin.map(wallet => {
                let price;
                if(__DEV__){
                    price = data.find((price) => { return price.name.toUpperCase() === 'BTC' });
                }else{
                    price = data.find((price) => { return price.name.toUpperCase() === wallet.symbol.toUpperCase() });
                }
                
                let priceInUsd = Number(wallet.balance) * Number(price.price)
                total += priceInUsd;

                return {...wallet, 'price': priceInUsd, usdRate: Number(price.price)}
            })
            
            this.setState({ total: total.toFixed(2), displayWalletCoin: newDisplayWalletCoin });
        }

        // for (let i = 0; i < coinList.length; i++) {
        //     let coin = coinList[i];
        //     let price = data.find((price) => { return price.name === coin.symbol });
        //     if (price) {
        //         total += Number(coin.balance) * Number(price.price);
        //     }
        // }
    }

    async getNetworkById(network_id) {
        // let isTestnet = global.isTestnet;
        
        // let id = isTestnet ? network_id ?? 4 : network_id ?? 1;
        // let networkDao =  global.dao[NETWORK];
        // let networks = await networkDao.getAll();
        // console.log("Network ID: ", network_id)
        // console.log("Networks: ", networks)
        // networks.filter(network => {
        //     if(network.id === id) this.setState({selectedNetwork: network})
        // })
        let networkDao =  global.dao[NETWORK];
        let networks = await networkDao.getAll();

        this.props.onSelectedNetworkId({selectedNetworkId: network_id})
        return networks.filter(network => network.id === network_id)
    }

    async scanningBtcWallet(eventRes) {
        if(!Boolean(eventRes.status)){
            AlertUtil.showAttention(eventRes.message);
        }else{
            let defaultNetwork = global.isTestnet ? 4 : 1;
            let network = await this.getNetworkById(defaultNetwork)
            let {id, name} = network[0]
            await this.getAllWallets(id, name)
            if(this.state.selectedNetworkId === defaultNetwork) {
                this.setState({
                    displayWalletCoin: this.state.walletCoin[id]
                }, () => {
                    this.calculateTotal()
                })
            }
            this.setState({
                isLoadingBtcWallet: false,
                btcRefreshing: false,
            })
        }
    }

    async scanningEthWallet(eventRes) {
        if(!Boolean(eventRes.status)){
            //TODO: Error here
            AlertUtil.showAttention(eventRes.message);
        }else{
            let defaultNetwork = global.isTestnet ? 5 : 2;
            let network = await this.getNetworkById(defaultNetwork)
            let {id, name} = network[0]
            await this.getAllWallets(id, name)
            if(this.state.selectedNetworkId === defaultNetwork) {
                this.setState({
                    displayWalletCoin: this.state.walletCoin[id]
                }, () => {
                    this.calculateTotal()
                })
            }
            this.setState({
                isLoadingEthWallet: false,
                ethRefreshing: false,
            })
        }
    }

    async scanningTrxWallet(eventRes) {
        if(!Boolean(eventRes.status)){
            AlertUtil.showAttention(eventRes.message);
        }else{
            let defaultNetwork = global.isTestnet ? 6 : 3;
            let network = await this.getNetworkById(defaultNetwork)
            let {id, name} = network[0]
            await this.getAllWallets(id, name)
            if(this.state.selectedNetworkId === defaultNetwork) {
                this.setState({
                    displayWalletCoin: this.state.walletCoin[id]
                }, () => {
                    this.calculateTotal()
                })
            }
            this.setState({
                isLoadingTrxWallet: false,
                trxRefreshing: false,
            })
        }
    }

    async componentDidMount() {
        const { type } = this.props.getPinTypeData;
        this.setState({ 
            type,
            showLoading: true, 
            btcRefreshing: true, 
            ethRefreshing: true, 
            trxRefreshing: true
        });
        let bitcoinService = global.services[BITCOIN_SERVICE]
        let ethereumService = global.services[ETHEREUM_SERVICE]
        let tronService = global.services[TRON_SERVICE]
        bitcoinService.addEventListener('refresh', (eventRes) => this.scanningBtcWallet(eventRes));
        ethereumService.addEventListener('refresh', (eventRes) => this.scanningEthWallet(eventRes));
        tronService.addEventListener('refresh', (eventRes) => this.scanningTrxWallet(eventRes));
        switch(type) {
            case PIN_TYPE.LOGIN:
                let defaultNetwork = this.props.getNetwork.networkId ?? (global.isTestnet ? 4 : 1);
                let network = await this.getNetworkById(defaultNetwork)
                let {id, name} = network[0]
                await this.getAllWallets(id, name)
                this.setState({
                    selectedNetworkId: defaultNetwork,
                    displayWalletCoin: this.state.walletCoin[id]
                }, () => {
                    this.calculateTotal()
                })
                break;
            case PIN_TYPE.CREATE_WALLET:
            case PIN_TYPE.IMPORT_WALLET:
                bitcoinService.once('import', (eventRes) => this.scanningBtcWallet(eventRes));
                ethereumService.once('import', (eventRes) => this.scanningEthWallet(eventRes))
                tronService.once('import', (eventRes) => this.scanningTrxWallet(eventRes));
                this.setState({
                    isLoadingBtcWallet: true, 
                    isLoadingEthWallet: true, 
                    isLoadingTrxWallet: true,
                })
                break;
            default: 
                this.setState({ 
                    showLoading: false, 
                    isLoadingBtcWallet: false, 
                    isLoadingEthWallet: false, 
                    isLoadingTrxWallet: false,
                    btcRefreshing: false, 
                    ethRefreshing: false, 
                    trxRefreshing: false
                });
        }

        const { getWalletListData, getSelectedNetworkIdData } = this.props;
        if(getWalletListData.data && getSelectedNetworkIdData.data){
            let walletCoin = getWalletListData.data;
            let selectedNetworkId = getSelectedNetworkIdData.data;
            this.setState({
                walletCoin: walletCoin,
                displayWalletCoin: walletCoin[selectedNetworkId],
                selectedNetworkId: selectedNetworkId,
            })
        } else {
            this.setState({isLoadingBtcWallet: true});
        }

        this.props.onAllPairPrice();
    }

    componentDidUpdate(prevProps) {
        const { getAllPairPriceData } = this.props;
        if (prevProps.getAllPairPriceData.isLoading && !getAllPairPriceData.isLoading) {
            this.setState({ showLoading: false });
            this.calculateTotal()
            console.log('price for coin',getAllPairPriceData)
        }
    }

    componentWillUnmount() {
        let bitcoinService = global.services[BITCOIN_SERVICE]
        let ethereumService = global.services[ETHEREUM_SERVICE]
        let tronService = global.services[TRON_SERVICE]
        bitcoinService.removeEventListener('refresh', () => this.scanningBtcWallet());
        ethereumService.removeEventListener('refresh', () => this.scanningEthWallet());
        tronService.removeEventListener('refresh', () => this.scanningTrxWallet());
    }

    _renderItem = ({ item, index }) => {
        return (
            <WalletItemView
                item={item}
                index={index}
                onPress={() => NavigationService.navigate('Coin', { item, shouldRefresh: (shouldRefresh) => {if(shouldRefresh) this.onRefresh()}})}
            />
        )
    }

    async onNetworkPress(network_id) {
        const allNetwork = Object.keys(this.state.walletCoin);
        this.props.onNetworkChanged(network_id)
        if(allNetwork.length && allNetwork.includes(network_id + '')) {
            this.setState({
                displayWalletCoin: this.state.walletCoin[network_id],
                selectedNetworkId: network_id,
            }, () => this.calculateTotal())
        } else {
            let network = await this.getNetworkById(network_id)
            let {id, name} = network[0]
            await this.getAllWallets(id, name)
            this.setState({
                selectedNetworkId: network_id,
                displayWalletCoin: this.state.walletCoin[id]
            }, () => {
                this.calculateTotal()
            })
        }
    }

    onRefresh = () => {
        //TODO: Refresh
        //Refreshing count down timer at Constants.js
        //Call Refresh Here
        let {selectedNetworkId, btcRefreshing, ethRefreshing, trxRefreshing} = this.state;
        if(btcRefreshing || ethRefreshing || trxRefreshing ) return;

        let bitcoinService = global.services[BITCOIN_SERVICE]
        let ethereumService = global.services[ETHEREUM_SERVICE]
        let tronService = global.services[TRON_SERVICE]

        if((selectedNetworkId === 4 || selectedNetworkId === 1) && !btcRefreshing) {
            bitcoinService.refresh()
            this.setState({ btcRefreshing: true })
        }else if((selectedNetworkId === 5 || selectedNetworkId === 2) && !ethRefreshing) {
            ethereumService.refresh()
            this.setState({ ethRefreshing: true })
        }else if((selectedNetworkId === 6 || selectedNetworkId === 3) && !trxRefreshing) {
            tronService.refresh()
            this.setState({ trxRefreshing: true })
        }
    }


    render() {
        const { selectedNetworkId, isLoadingBtcWallet, isLoadingEthWallet, isLoadingTrxWallet} = this.state;
        return (
            <AppContainer
                showLoading={this.state.showLoading}
                enableToolbar
                enableColorToolbar
                rightView={<AddToken selectedNetworkId={selectedNetworkId}/>}
                toolbarTitle={"BOCT WALLET"}>

                {/* {selectedNetworkId === 4 || selectedNetworkId === 1 || selectedNetworkId === 3 || selectedNetworkId === 6 ? */}
                <FlatList
                    ListHeaderComponent={
                    <WalletHeader
                        selectedNetworkId={selectedNetworkId}
                        total={this.state.total}
                        onPress={this.onNetworkPress}
                        onRefresh={this.onRefresh}
                        refreshing={this.state.btcRefreshing || this.state.ethRefreshing || this.state.trxRefreshing
                            // selectedNetworkId === 4 || selectedNetworkId === 1 ?
                            //     this.state.btcRefreshing :
                            // selectedNetworkId === 5 || selectedNetworkId === 2 ?
                            //     this.state.ethRefreshing :
                            // selectedNetworkId === 6 || selectedNetworkId === 3 ?
                            //     this.state.trxRefreshing : true
                        }
                    />}
                    renderItem={this._renderItem}
                    data={(selectedNetworkId === 4 || selectedNetworkId === 1) ?
                            isLoadingBtcWallet?LOADING_PLACEHOLDER:this.state.displayWalletCoin
                        :(selectedNetworkId === 5 || selectedNetworkId === 2) ?
                            isLoadingEthWallet?LOADING_PLACEHOLDER:this.state.displayWalletCoin
                        :(selectedNetworkId === 6 || selectedNetworkId === 3) &&
                            isLoadingTrxWallet?LOADING_PLACEHOLDER:this.state.displayWalletCoin
                    }
                    keyExtractor={(item, index) => `${item}${index}`.toString()}
                />      

                {/* {isLoadingBtcWallet ?
                    <View style={{flex: 1}}>
                        <WalletHeader
                            selectedNetworkId={selectedNetworkId}
                            total={this.state.total}
                            onPress={this.onNetworkPress}
                        />
                        <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
                            <ActivityIndicator size="large" color={Colors.primary}/>
                            <Text style={{fontSize: Styles.fs14, color: Colors.primary, marginTop: Styles.h8}}>Retrieving Data</Text>
                        </View>
                    </View>
                    :
                    selectedNetworkId === 4 || selectedNetworkId === 1?
                    <FlatList
                        ListHeaderComponent={
                        <WalletHeader
                            selectedNetworkId={selectedNetworkId}
                            total={this.state.total}
                            onPress={this.onNetworkPress}
                        />}
                    renderItem={this._renderItem}
                    data={this.state.displayWalletCoin}
                    keyExtractor={(item, index) => `${item}${index}`.toString()}
                />                
                {/* :
                <View style={{flex: 1}}>
                    <WalletHeader
                        selectedNetworkId={selectedNetworkId}
                        total={this.state.total}
                        onPress={this.onNetworkPress}
                    />
                    <View style={{flex: 1, alignItems: 'center', justifyContent: 'center'}}>
                        <Text>Coming Soon</Text>
                    </View>
                </View>
                } */}
            </AppContainer>
        )
    }
}

const mapStateToProps = store => ({
    getAllPairPriceData: Actions.getAllPairPrice(store),
    getNetwork: Actions.getNetwork(store),
    getPinTypeData: Actions.getPinType(store),

    getWalletListData: Actions.getWalletList(store),
    getSelectedNetworkIdData: Actions.getSelectedNetworkId(store),
});

const mapDispatchToProps = {
    onAllPairPrice: Actions.allPairPrice,
    onNetworkChanged: Actions.setNetwork,

    onWalletList: Actions.walletList,
    onSelectedNetworkId: Actions.selectedNetworkId,
};

export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(MainWallet);