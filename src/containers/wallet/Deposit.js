import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    Alert,
    Share,
} from 'react-native';
import Clipboard from '@react-native-community/clipboard';
import Toast from 'react-native-simple-toast';
import { connect } from 'react-redux';
import * as Animatable from 'react-native-animatable';

import AppContainer from '../../components/common/AppContainer';
import AddressModal from './AddressModal';
import AddAddressModal from './AddAddressModal';
import CardBackground from '../../components/common/CardBackground';
import IconTitleButton from '../../components/button/IconTitleButton';
import QrCodeAddress from './QrCodeAddress';
import DepositTabLayout from './DepositTabLayout';

import Colors from '../../constants/Colors';
// import BitcoinService from '../../services/BitcoinService';
import { WALLET, SEGWIT, LEGACY, BITCOIN_SERVICE, ETHEREUM_SERVICE, TRON_SERVICE, BITCOIN, BITCOIN_TESTNET, ETHEREUM, ETHEREUM_TESTNET, TRON, TRON_TESTNET } from '../../constants/Constants';
import AlertUtil from '../../utils/AlertUtil';

import Wallet from '../../models/refactor/Wallet';
import DataAccessObject from '../../dao/DataAccessObject';
import BitcoinService from '../../services/refactor/BitcoinService';
import Styles from '../../constants/Styles';

const TAB_LIST = [
    { id: 1, name: SEGWIT },
    { id: 2, name: LEGACY },
    // {id: 0, name: BECH32},
]

class Deposit extends Component {
    constructor(props) {
        super(props);
        const { symbol, colorImage, networkName } = this.props.route.params.coinData;
        this.state = {
            selectedNetworkName: networkName,
            selectedCoinName: symbol,
            selectedCoinIcon: colorImage,
            selectedTabId: -1,
            activeAddressId: this.props.route.params.activeAddressId,

            showCoinAddress: null,

            // bech32AddressList: [],
            segwitAddressList: [],
            legacyAddressList: [],

            selectedAddress: null,
            selectedAddressList: [],

            showLoading: false,
            showAddAddress: false,
            showAddressOption: false,
            enableSelect: false,
            selectedTab: 1,
            coinAddress: null,
            sqliteService: null,
            label: 'My New Address'
        }
        this.onTabSelected = this.onTabSelected.bind(this);
        this.onAddressSelected = this.onAddressSelected.bind(this);
        this.onConfirmPress = this.onConfirmPress.bind(this);
    }

    showBitcoinDeposit(addresses) {

        // let bech32AddressList = addresses['BECH32']['EXTERNAL']['addresses']
        let segwitAddressList = addresses[SEGWIT].EXTERNAL.addresses
        let legacyAddressList = addresses[LEGACY].EXTERNAL.addresses

        this.setState({
            coinAddress: addresses,
            // bech32AddressList,
            segwitAddressList,
            legacyAddressList,
        });

        this.onTabSelected(TAB_LIST[0]);
    }

    showEthereumDeposit(addresses) {
        let addressList = Object.keys(addresses.EXTERNAL.addresses).map(addr => {
            return {
                label: 'No Label',
                address: addr
            }
        })
        this.setState({
            coinAddress: addresses,
            selectedAddress: addressList.length > 0 ? addressList[0] : null,
            selectedAddressList: addressList,
            enableSelect: addressList.length > 1
        });
    }

    componentDidMount() {
        this.getAddresses();
    }

    async getAddresses() {
        const { coinId } = this.props.route.params.coinData;

        // let bitcoinService = global.services[BITCOIN_SERVICE]
        // console.log('wallet addrss', await bitcoinService.getWallets())
        let walletDao = global.dao[WALLET];
        let walletModel = new Wallet(null, null, coinId)
        let walletData = await walletDao.orConditionalGet(walletModel);

        
        let walletAddrId = walletData.map(wallet => {
            return wallet.address_id
        })
        let queryAddrId = '';
        walletAddrId.forEach((id, index) => {
            if(index != walletAddrId.length-1){
                queryAddrId += `"${id}",`
            }else{
                queryAddrId += `"${id}"`
            }
        })
        let sql = `SELECT * FROM Addresses where id IN (${queryAddrId}) ORDER BY id DESC`;
        let dao = new DataAccessObject(); 
        let addressList = await dao.executeSql(sql);
        console.log('addrs', addressList)

        let selectedAddress = null
        if(this.state.activeAddressId !== null) {
            selectedAddress = addressList.find(a => a.id === this.state.activeAddressId)
        }else if(addressList.length > 0) {
            selectedAddress = addressList[0]
        }

        this.setState({
            selectedAddress,
            selectedAddressList: addressList,
            enableSelect: addressList.length > 1
        }, () => {
            console.log('ALL ADDRESS', this.state.selectedAddressList, addressList)
        })
    }

    onTabSelected(tab) {
        //TODO filter display address
        let addressList = [];
        switch (tab.name) {
            // case BECH32:
            // addressList = this.state.bech32AddressList;
            // break
            case SEGWIT:
                addressList = this.state.segwitAddressList;
                break
            case LEGACY:
                addressList = this.state.legacyAddressList;
                break
        }
        this.setState({
            selectedTabId: tab.id,
            selectedAddress: addressList.length > 0 ? addressList[0] : null,
            selectedAddressList: addressList,
        })

        this.setState({ enableSelect: addressList.length > 1 })
    }

    onAddressSelected(selectedAddress) {
        this.setState({
            selectedAddress,
            showAddressOption: false
        })
    }

    async deriveNewAddress(label) {
        const Account = 0;
        const IsInternal = false;

        let bitcoinService = global.services[BITCOIN_SERVICE]
        let ethereumService = global.services[ETHEREUM_SERVICE]
        let tronService = global.services[TRON_SERVICE]

        switch(this.state.selectedNetworkName.toUpperCase()) {
            case BITCOIN:
            case BITCOIN_TESTNET:
                let type = BitcoinService.SEGWIT;
                await bitcoinService.generateAddress(type, Account, label, IsInternal)
                break;
            case ETHEREUM:
            case ETHEREUM_TESTNET:
                await ethereumService.generateAddress(Account, label, IsInternal)
                break;
            case TRON:
            case TRON_TESTNET:
                await tronService.generateAddress(Account, label, IsInternal)
                break;
            default:
                console.error('Network is required');
        }

        return;
        // let addressDao = global.dao[ADDRESS]
        // console.log('address', await addressDao.getAll())
        // const { coinId } = this.props.route.params.coinData;
        // let walletDao = global.dao[WALLET];
        // let walletModel = new Wallet(null, null, coinId)
        // let walletData = await walletDao.orConditionalGet(walletModel);
        // console.log(walletData)
    }

    addAddressToList(address) {
        let addressList = [];
        switch (this.state.selectedTabId) {
            case 1:
                addressList.push(...this.state.segwitAddressList);
                addressList.push(address);
                this.setState({ segwitAddressList: addressList })
                break
            case 2:
                addressList.push(...this.state.legacyAddressList);
                addressList.push(address);
                this.setState({ legacyAddressList: addressList })
                break
        }

        this.setState({
            selectedAddress: addressList[addressList.length - 1],
            selectedAddressList: addressList,
        })

        this.setState({ enableSelect: addressList.length > 1 })
    }

    onCopyAddressPress() {
        const { selectedAddress } = this.state;
        Toast.show('Copied to clipboard');
        Clipboard.setString(selectedAddress.address);
    }

    onAddAddressPress() {
        this.setState({ showAddAddress: true })
    }

    async onConfirmPress(label) {
        if (label.length > 0) {
            this.setState({ showLoading: true })
            await this.deriveNewAddress(label)
            this.getAddresses()
            this.setState({ showLoading: false });
        } else {
            AlertUtil.showAttention("Please enter your address label")
        }
        this.setState({ showAddAddress: false })
    }

    onShareAddressPress = async () => {
        const { selectedAddress } = this.state;
        try {
            const result = await Share.share({
                message: selectedAddress.address,
            });
            if (result.action === Share.sharedAction) {
                if (result.activityType) {
                    // shared with activity type of result.activityType
                } else {
                    // shared
                }
            } else if (result.action === Share.dismissedAction) {
                // dismissed
            }
        } catch (error) {
            alert(error.message);
        }
    };

    _renderModal(){
        return (
            <View>
                <AddressModal
                    show={this.state.showAddressOption}
                    addressList={this.state.selectedAddressList}
                    onAddressSelected={this.onAddressSelected}
                    onClosePress={() => { this.setState({ showAddressOption: false }) }}
                />
                <AddAddressModal
                    show={this.state.showAddAddress}
                    onConfirmPress={this.onConfirmPress}
                    onClosePress={() => { this.setState({ showAddAddress: false }) }}
                />
            </View>
        )
    }

    _renderActions(){
        return (
            <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
                <IconTitleButton
                    onPress={() => this.onCopyAddressPress()}
                    backgroundColor={Colors.green}
                    icon={require('../../assets/wallet/address_copy.png')}
                    title={`Copy\nAddress`}
                />

                <IconTitleButton
                    onPress={() => this.onAddAddressPress()}
                    backgroundColor={Colors.green}
                    icon={require('../../assets/wallet/address_add.png')}
                    title={`Add\nAddress`}
                />

                <IconTitleButton
                    onPress={this.onShareAddressPress}
                    backgroundColor={Colors.green}
                    icon={require('../../assets/wallet/address_share.png')}
                    title={`Share\nAddress`}
                />
            </View>
        )
    }

    _renderHeader(){
        const { selectedCoinIcon, selectedCoinName } = this.state;
        return (
            <View style={styles.headerContainer}>
                <Image source={selectedCoinIcon} style={styles.img} />
                <Text style={styles.coin}>{selectedCoinName}</Text>
            </View>
        )
    }
    render() {
        return (
            <AppContainer
                enableToolbar
                enableBack
                enableScroll
                toolbarTitle="Deposit"
                showLoading={this.state.showLoading}
                colorTitle={Colors.white50}>

                <CardBackground>
                    {this._renderHeader()}

                   <DepositTabLayout
                        tabList={TAB_LIST}
                        selectedTabId={this.state.selectedTabId}
                        onTabSelected={this.onTabSelected}
                    />

                    <QrCodeAddress
                        onShowAddressPress={() => { this.setState({ showAddressOption: true }) }}
                        enableSelect={this.state.enableSelect}
                        selectedAddress={this.state.selectedAddress}
                    />

                    {this._renderActions()}
                    {this._renderModal()}
                </CardBackground>
            </AppContainer>
        )
    }
}

const styles = StyleSheet.create({
    headerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        margin: Styles.w6
    },
    coin:{
        fontSize: Styles.fs20, 
        flex: 0.95,
        marginLeft: Styles.w4,
    },
    img: {
        height: Styles.w44,
        width: Styles.w44,
    },
    buttonContainer: {
        alignItems: 'center',
    },
    buttonTitle: {
        color: Colors.black60,
        textAlign: 'center',
        fontSize: Styles.fs14,
    },
})

const mapStateToProps = store => ({
});

const mapDispatchToProps = {
};

export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(Deposit);