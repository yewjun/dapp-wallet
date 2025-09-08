import React, { Component, setState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    TextInput
} from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import moment from 'moment';

import AppContainer from '../../components/common/AppContainer';
import Colors from '../../constants/Colors';
import SqliteService, {ADDRESSES_DETAIL, WALLET_COIN} from '../../services/SqliteService';

const TICK = require('../../assets/button/tick.png');
const WITHDRAW = require('../../assets/button/withdrawal.png');
const PENDING = require('../../assets/button/pending.png');
import {ellipsis, roundDown} from '../../utils/Util';
import { ETHEREUM, BITCOIN } from '../../constants/Constants';

const BTC_CONFIRMATION = 3;
const ETH_CONFIRMATION = 12;
const ETH_DECIMALS = 18;

class Transaction extends Component {

    constructor(props) {
        super(props);
        this.state = {
            pending: false,
            history: true,
            image: '',
            selectedCoin: this.props.route.params.coin,
            selectedSymbol: this.props.route.params.symbol,
            transactions: []
        }
    }

    async componentDidMount() {
        const {selectedCoin} = this.state;
        let sqliteService = new SqliteService();
        let info = await sqliteService.readDB();
        let addrs = info[ADDRESSES_DETAIL];
        let wallet = info[WALLET_COIN];
        let transactions = [];

        if(selectedCoin.toUpperCase() === BITCOIN){
            Object.keys(addrs).find(coin => {
                if(coin.toUpperCase() === selectedCoin.toUpperCase()){
                    for(let [address, coinTrx] of Object.entries(addrs[coin])){
                        coinTrx.transactions.map(trx =>{
                            // TODO: calculate receive that belongs to owner 
                            // if(trx.amount === 'Send'){
                            //     amount = trx.input_amount;
                            // }else{
                            //     trx.outputs.forEach(receive => {
                            //         receive.addresses.filter(addr => addr === address).map()
                            //     })
                            //     amount = trx.output_amount
                            // }
                            transactions.push({
                                dateTime: trx.time * 1000,
                                txid: ellipsis(3, trx.txid, 5),
                                fee: trx.fee,
                                action: trx.action,
                                amount: trx.amount === 'Send' ? trx.input_amount : trx.output_amount,
                                isConfirmed: trx.confirmations >= BTC_CONFIRMATION ? true : false
                            })
                        });
                    }
                }
            })
        }

        if(selectedCoin.toUpperCase() === ETHEREUM){
            Object.keys(wallet[ETHEREUM]).forEach(type => {
                if(type !== 'balances'){
                    for(let [addr, value] of Object.entries(wallet[ETHEREUM][type].addresses)) {
                        let trxs = value.transactions.map(trx => {
                            return {
                                dateTime: trx.timeStamp * 1000,
                                txid: ellipsis(3, trx.hash, 5),
                                fee: (trx.gasPrice / Math.pow(10,ETH_DECIMALS)).toFixed(8),
                                action: trx.from === addr ? "Send" : "Receive",
                                amount: trx.value / Math.pow(10,ETH_DECIMALS),
                                isConfirmed: trx.confirmations >= ETH_CONFIRMATION ? true : false
                            }
                        })
                        Array.prototype.push.apply(transactions, trxs);
                    }
                }
            })
        }

        this.setState({transactions})
    }


    onPressHistory = () => {
        this.setState({
            history: true,
            pending: false
        })
    }

    onPressPending = () => {
        this.setState({
            history: false,
            pending: true

        })
    }

    // FirstRoute = () => (
    //     <View style={[styles.scene, { backgroundColor: '#ff4081' }]} />
    // );

    // SecondRoute = () => (
    //     <View style={[styles.scene, { backgroundColor: '#673ab7' }]} />
    // );



    _renderItem = ({ item, index }) => {
        const {selectedSymbol} = this.state;
        let image = '';

        if (item.isConfirmed) {
            image = TICK;
        } else {
            image = PENDING;
        }

        return (

            <View style={styles.row}>
                <View style={styles.col}>
                    {/* <View style={{ flexDirection: 'row' }}> */}
                        <Text style={styles.text}>{moment(item.dateTime).format('DD/MM/YYYY')}</Text>
                        <Text style={styles.text}>{moment(item.dateTime).format('HH:mm:ss')}</Text>
                    {/* </View> */}
                    <Text style={[styles.text, { color: Colors.blue90 }]}>{item.txid}</Text>
                </View>
                <View style={styles.col}>
                    <Text style={styles.text}>Amount:</Text>
                    <Text style={[styles.text, {textAlign: 'right'}]}>{item.amount + ' ' + selectedSymbol}</Text>
                    <Text style={styles.text}>Fee: </Text>
                    <Text style={[styles.text, {textAlign: 'right'}]}>{item.fee + ' ' + selectedSymbol}</Text>
                </View>
                <View style={[styles.col, { flex: 1, alignItems: 'center', justifyContent: 'center' }]}>
                    <Image source={image} />
                    <Text style={styles.text}>{item.action}</Text>
                </View>
            </View>

        )

    }


    render() {
        const {transactions} = this.state;
        // const [index, setIndex] = React.useState(0);
        // const [routes] = React.useState([
        //     { key: 'first', title: 'First' },
        //     { key: 'second', title: 'Second' },
        // ]);

        // const renderScene = SceneMap({
        //     first: FirstRoute,
        //     second: SecondRoute,
        // });
        return (
            <AppContainer
                enableToolbar={true}
                enableBack={true}
                toolbarTitle="Transaction"
                colorTitle={Colors.white50}>

                <View style={styles.container}>
                    {/* <View style={styles.buttonContainer}>
                        <TouchableOpacity
                            style={[styles.button, { backgroundColor: this.state.history ? Colors.khaki : '#F0F3F5', }]}
                            onPress={this.onPressHistory}
                        >
                            <Text style={[styles.buttonText, { color: this.state.history ? Colors.white : Colors.black50 }]}>HISTORY</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.button, { backgroundColor: this.state.pending ? Colors.khaki : '#F0F3F5' }]}
                            onPress={this.onPressPending}>
                            <Text style={[styles.buttonText, { color: this.state.pending ? Colors.white : Colors.black50 }]}>PENDING</Text>
                        </TouchableOpacity>
                    </View> */}
                    <FlatList
                        renderItem={this._renderItem}
                        data={transactions}
                        showsVerticalScrollIndicator={false}
                        style={{paddingVertical: 8}}
                        keyExtractor={(item, index) => `${item}${index}`.toString()}/>
                </View>
            </AppContainer>
        )
    }
}



const styles = StyleSheet.create({

    container: {
        flex: 1,
        paddingHorizontal: 8,
    },

    buttonContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center'

    },

    button: {
        margin: 10,
        borderRadius: 10,
        shadowColor: 'rgb(150, 150, 150)',
        shadowOffset: { width: 1, height: 1 },
        shadowOpacity: 1,
        shadowRadius: 2,
        elevation: 8,

    },

    buttonText: {
        paddingHorizontal: 30,
        paddingVertical: 6,
        fontSize: 15
    },

    row: {
        borderRadius: 10,
        flexDirection: 'row',
        backgroundColor: Colors.blue10,
        marginVertical: 2
    },

    col: {

        borderLeftColor: Colors.white,
        borderLeftWidth: 1,
        padding: 10
    },

    text: {
        fontSize: 14
    },

    list: {
        flex: 1,
        marginVertical: 20
    }


})

export default Transaction;