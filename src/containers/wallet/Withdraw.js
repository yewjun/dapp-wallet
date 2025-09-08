import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
} from 'react-native';
import { connect } from 'react-redux';
import Actions from '../../actions';
import AppContainer from '../../components/common/AppContainer';
import CardBackground from '../../components/common/CardBackground';
import FormInput from '../../components/input/FormInput';

import WalletButton from '../../components/button/WalletButton'

import AlertUtil from '../../utils/AlertUtil';
import NavigationService from '../../navigator/NavigationService';
import { BITCOIN, BITCOIN_TESTNET, ETHEREUM, ETHEREUM_TESTNET, TRON, TRON_TESTNET, BITCOIN_SERVICE, ETHEREUM_SERVICE, TRON_SERVICE } from '../../constants/Constants';
import { BtcWithdrawDTO, BtcWithdrawalAddress } from '../../models/Bitcoin/refactor/WithdrawDTO';
import { EthWithdrawDTO, EthWithdrawalAddress } from '../../models/Ethereum/refactor/WithdrawDTO';
import { TrxWithdrawDTO, TrxWithdrawalAddress } from '../../models/Tron/refactor/WithdrawDTO';

import Wallet from '../../models/refactor/Wallet';
import Coin from '../../models/refactor/Coin';
import { WALLET, COIN } from '../../constants/Constants';
import Styles from '../../constants/Styles';
import Colors from '../../constants/Colors';

const scanIcon = require('../../assets/wallet/scanqr_icon.png');

class Withdraw extends Component {
    constructor(props) {
        super(props);
        let coin = this.props.route.params.coinData;
        console.log("coin: ", coin)
        this.state = {
            // sendAmount: 0.02
            coinId: coin.coinId,
            coinDp: coin.coinDp,
            selectedNetworkName: coin.networkName,
            selectedCoinName: coin.symbol,
            selectedCoinIcon: coin.colorImage,
            activeAddressId: this.props.route.params.activeAddressId,
            sendTo: '',
            sendFrom: '',
            sendAmount: 0,    // out amount
            // sendTo: '2NBTPcZZzHoXYKKNzqeEwodayU6xSaN4mC2',
            // sendAmount: 0.000001,    // out amount
            price: 0,
            walletBalance: 0,
            coin,
            showLoading: false,
            trxFee: null
            // sendAmount: 0.0002   // fees
            // sendAmount: 0.0001   // in amount

            // sendAmount: 0.0131
        }
    }

    async componentDidMount() {
        this.setState({ showLoading: true })

        if (__DEV__) {
            this.setState({
                sendTo: 'tb1qmcq839drusas58hzqxggah448mqseuavh9nu4j',
                sendAmount: 0.00001    // out amount
            })
        }

        this.setState({ showLoading: false })
        const {coinId, networkId, balance} = this.props.route.params.coinData;
        const {selectedAddress} = this.props.route.params;
        const {activeAddressId} = this.state;

        let walletBalance = 0;
        if(networkId === 1 || networkId === 4) {
            walletBalance = balance;
        }else{
            let coinDao = global.dao[COIN];
            let coin = new Coin(null, null, null, networkId)
            let foundCoin = await coinDao.orConditionalGet(coin);
    
            let walletDao = global.dao[WALLET];
            let walletModel = new Wallet(null, activeAddressId, coinId)
            let walletData = await walletDao.andConditionalGet(walletModel);

            walletBalance = (walletData[0].balance*1) / (10 **foundCoin[0].decimal_point)
        }
        this.setState({walletBalance, sendFrom: selectedAddress})
    }

    to(amount) {
        return Number(amount + `e+${this.state.coinDp}`);
    }

    fromDecimal(amount) {
        return Number(amount + `e-${this.state.coinDp}`);
    }

    accumulateUnspentAmount(inputUnspent) {
        return inputUnspent.reduce((acc, cur) => {
            return acc + (cur.balance * 1);
        }, 0)
    }

    async send(changeAddr, unspents) {
        const { sendTo, sendAmount } = this.state;
        let bitcoinService = global.services[BITCOIN_SERVICE];
        try {
            let withdrawDTO = new WithdrawDTO();
            withdrawDTO.setChangeAddress(changeAddr)
            withdrawDTO.addOutput(new VOut(sendTo, ('' + sendAmount)));
            unspents.forEach(item => {
                withdrawDTO.addInput(new VIn(item.txid, item.index, item.path));
            })
            console.log(withdrawDTO)
            let resTxid = await bitcoinService.withdraw(withdrawDTO);
            return resTxid;
        } catch (err) {
            throw new Error('Withdraw Error: ', err.message)
        }
    }

    async bitcoinWithdraw() {
        let { sendTo, sendAmount, coinId } = this.state;
        console.log('withdraw data', sendTo, this.to(sendAmount))
        let bitcoinService = global.services[BITCOIN_SERVICE];

        let withdrawalAddress = new BtcWithdrawalAddress(sendTo, this.to(sendAmount));
        let withdrawDto = new BtcWithdrawDTO();
        withdrawDto.addWithdrawalAddress(withdrawalAddress);

        try{
            let fee = await bitcoinService.createWithdrawal(withdrawDto, 0, coinId);
            let trxFee = this.fromDecimal(fee.estimatedFee);
            console.log('withdraw estimatedFee', trxFee)
            this.setState({ trxFee, showLoading: false })
            AlertUtil.showYesNo("Confirm Withdrawal",
                `Send To: ${sendTo}\nAmount: ${sendAmount} BTC\nEstimated Fee: ${trxFee} BTC`,
                "Confirm", "Cancel", async () => this.proceedBTCWithdraw()
            )
        } catch(err){
            this.setState({showLoading: false})
            AlertUtil.showAttention(err.message);
            return;
        }
        // console.log(await bitcoinService.withdraw());
    }

    async proceedBTCWithdraw(){
        this.setState({showLoading: true})
        try {
            let bitcoinService = global.services[BITCOIN_SERVICE];
            let txid = await bitcoinService.withdraw()
            console.log('withdraw succ txid', txid)    
            AlertUtil.showYes("Success", 
                `Withdrawal Request has been broadcast to blockchain\nTransaction Id: ${txid}`,
                "Close", () => {
                    this.props.route.params.shouldRefresh(true);
                    this.setState({
                        sendTo: '',
                        sendAmount: 0
                    })
                })
        } catch(err){
            this.setState({showLoading: false})
            AlertUtil.showAttention(err.message);
            return;
        }
    }

    async ethereumWithdraw() {
        let { sendFrom, sendTo, sendAmount, coinId } = this.state;
        // let sendFrom = "0xE27B8ff26181602D947b14bB820dcE44cBe0a054";
        // sendTo = "0x0F3EFF5CacEe63045be97281316457fb78dd659E";
        // sendAmount = 1
        // console.log('eth withdraw data', sendFrom, sendTo, this.to(sendAmount))
        let ethereumService = global.services[ETHEREUM_SERVICE];

        let withdrawDto = new EthWithdrawDTO();
        withdrawDto.setFromAddress(sendFrom);
        let withdrawalAddress = new EthWithdrawalAddress(sendTo, this.to(sendAmount));
        withdrawDto.addWithdrawalAddress(withdrawalAddress);

        try{
            let fee = await ethereumService.createWithdrawal(withdrawDto, coinId);
            // console.log('withdraw estimatedFee', fee)
            // let trxFee = this.fromDecimal(fee);
            this.setState({ fee, showLoading: false })
            AlertUtil.showYesNo("Confirm Withdrawal",
                `Send To: ${sendTo}\nAmount: ${sendAmount} ${this.state.selectedCoinName}\nEstimated Fee: ${fee} ${this.state.selectedCoinName}`,
                "Confirm", "Cancel", async () => this.proceedETHWithdraw()
            )
        } catch(err){
            this.setState({showLoading: false})
            AlertUtil.showAttention(err.message);
            return;
        }
    }

    async proceedETHWithdraw(){
        this.setState({showLoading: true})
        try {
            let ethereumService = global.services[ETHEREUM_SERVICE];
            let res = await ethereumService.withdraw()
            if(res?.status) {
                AlertUtil.showYes("Success", 
                    `Withdrawal Request has been broadcast to blockchain`,
                    // `Withdrawal Request has been broadcast to blockchain\nTransaction Id: ${txid}`,
                    "Close", () => {
                        this.props.route.params.shouldRefresh(true);
                        this.setState({
                            sendTo: '',
                            sendAmount: 0
                        })
                    })
            }else{
                AlertUtil.showAttention(res.message);
            }
        } catch(err){
            AlertUtil.showAttention(err.message);
            return;
        }
        this.setState({showLoading: false})
    }

    tronWithdraw() {
        this.setState({showLoading: false})
        let { coinId, sendFrom, sendAmount, sendTo } = this.state;
        if(coinId === 4 || coinId === 9){
            AlertUtil.showYesNo("Confirm Withdrawal",
                    `Send To: ${sendTo}\nAmount: ${sendAmount} ${this.state.selectedCoinName}`,
                    "Confirm", "Cancel", async () => this.proceedTRXWithdraw()
                )
        }else {
            AlertUtil.showYesNo("Confirm Withdrawal",
                    `Send To: ${sendTo}\nAmount: ${sendAmount} ${this.state.selectedCoinName}\n\nNote: TRC 20 token transfer may consume energy. If energy is insufficient, TRX will be burned. Please ensure that you hold a certain amount of TRX to avoid transfer failure.`,
                    "Confirm", "Cancel", async () => this.proceedTRXWithdraw()
                )
        }
    }

    async proceedTRXWithdraw() {
        this.setState({showLoading: true})
        let { coinId, sendFrom, sendAmount, sendTo } = this.state;
        // let sendFrom = "TUNyt3EUqAFQTFVFxq56a1QA5UNaKdkqJV";
        // sendTo = "TQnvQCgkN9xbmqSrfakkWFt6BNL9XwNM2J";
        // sendAmount = 1
        let tronService = global.services[TRON_SERVICE];

        let withdrawDto = new TrxWithdrawDTO();
        withdrawDto.setFromAddress(sendFrom);
        let withdrawalAddress = new TrxWithdrawalAddress(sendTo, this.to(sendAmount));
        withdrawDto.addWithdrawalAddress(withdrawalAddress);

        try{
            let res = await tronService.withdraw(withdrawDto, coinId);
            if(res?.status) {
                AlertUtil.showYes("Success", 
                    `Withdrawal Request has been broadcast to blockchain\nTransaction Id: ${res?.data}`,
                    "Close", () => {
                        this.props.route.params.shouldRefresh(true);
                        this.setState({
                            sendTo: '',
                            sendAmount: 0
                        })
                    })
            }else{
                AlertUtil.showAttention(res.message);
            }
        } catch(err){
            AlertUtil.showAttention(err.message);
            return;
        }
        this.setState({showLoading: false})
    }

    async onSend() {
        this.setState({showLoading: true})
        const { selectedNetworkName } = this.state;
        switch (selectedNetworkName.toUpperCase()) {
            case BITCOIN:
            case BITCOIN_TESTNET:
                this.bitcoinWithdraw();
                break;
            case ETHEREUM:
            case ETHEREUM_TESTNET:
                this.ethereumWithdraw();
                break;
            case TRON:
            case TRON_TESTNET:
                this.tronWithdraw();
                break;
            default:
                console.error('Network is required');
        }
    }

    _renderHeader(){
        const { coin } = this.state;
        return (
            <View style={styles.coinContainer}>
                <Image source={coin.colorImage} style={styles.img} />
                <Text style={{ fontSize: Styles.fs20, marginLeft: Styles.w10}}>{coin.networkName}</Text>
            </View>
        )
        {/* <View style={styles.coinContainer}>
                <Image source={coin.colorImage} style={styles.img} />
                <View style={{ marginHorizontal: Styles.w10 }}>
                    <Text style={{ fontSize: Styles.f26 }}>{coin.networkName}</Text>
                    <Text style={{ fontSize: Styles.fs16 }}>$ {coin.balance}</Text>
                    <Text style={{ fontSize: Styles.fs16 }}>USD {(coin.balance * coin.price).toFixed(2)}</Text>
                </View>
            </View> */}
    }

    render() {
        const { coin } = this.state;
        return (
            <AppContainer
                enableToolbar
                enableBack
                toolbarTitle={'Withdraw'}
                showLoading={this.state.showLoading}>

                {/* <TouchableOpacity onPress={() => {this.props.route.params.shouldRefresh(true); NavigationService.goBack()}}>
                    <Text>Hello World</Text>
                </TouchableOpacity> */}

                <CardBackground>
                    {this._renderHeader()}

                    {!(coin.networkId === 1 || coin.networkId === 4) && (
                        <FormInput
                            containerStyle={{marginTop: Styles.h20}}
                            title={'Send Address'}
                            placeholder={"Address"}
                            value={this.state.sendFrom}
                        />
                    )}

                    <FormInput
                        containerStyle={{marginTop: Styles.h20}}
                        title={'To Address'}
                        placeholder={"Address"}
                        value={this.state.sendTo}
                        onChangeText={(sendTo) => { this.setState({ sendTo }) }}
                        actionImage={scanIcon}
                        actionImagePress={() => NavigationService.navigate('ScanQR', { onGoBack: (sendTo) => { this.setState({ sendTo }) } })}
                    />


                    <FormInput
                        containerStyle={{marginTop: Styles.h20}}
                        title={'Withdraw Amount'}
                        subTitle={`Available: ${this.state.walletBalance} ${coin.symbol}`}
                        placeholder="Amount"
                        value={this.state.sendAmount + ''}
                        onChangeText={(sendAmount) => { this.setState({ sendAmount })}}
                        subValue={coin.symbol}
                        actionText={'MAX'}
                        actionTextPress={() => this.setState({ sendAmount: this.state.walletBalance })}
                    />

                    <View style={{ flex: 1 }} />

                    <WalletButton
                        title="Send"
                        onPress={() => this.onSend()}
                    />
                </CardBackground>
            </AppContainer>
        )
    }
}



const styles = StyleSheet.create({
    coinContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    img: {
        height: Styles.w44,
        width: Styles.w44,
    },
    input: {
        flexDirection: 'row',
        borderColor: Colors.black20,
        borderWidth: 1,
        borderRadius: 6,
        minWidth: 200,
        padding: 12,
        fontSize: 16,
        marginTop: 4,
    },
    text: {
        color: Colors.black60,
        fontSize: 20,
    },
})

const mapStateToProps = store => ({
    getAllPairPriceData: Actions.getAllPairPrice(store),
});

const mapDispatchToProps = {
};

export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(Withdraw);