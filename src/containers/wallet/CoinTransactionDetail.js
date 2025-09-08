import React from 'react';
import { View, Text, Image, Dimensions } from 'react-native';

import CardView from '../../components/cardView';
import { TouchableOpacity } from 'react-native-gesture-handler';

const ScreeWidth = Dimensions.get("window").width;

const bitcoin = require('../../assets/coins/bitcoinDetailIcon.png');

class CoinTransactionDetail extends React.Component {
    constructor(props) {
        super(props);
        let param = this.props.route.params;
        console.log(param)
        this.state = {
            response: param.response,
        }
    }

    render() {
        return (
            <>
                <View style={styles.coinTransactionView}>
                    <View style={{ marginVertical: 25, justifyContent: 'center', alignItems: 'center' }}>
                        <Image source={bitcoin} />
                        <Text>Bitcoin (BTC)</Text>
                        <Text style={{ fontSize: 37 }}>0.0459408</Text>
                        <Text style={{ fontSize: 21 }}>USD 536.28</Text>
                    </View>

                    <CardView>
                        <View style={styles.cardViewDetail}>
                            <View style={styles.titleBody}>
                                <Text style={styles.title}>Date/Time</Text>
                                <Text>2020-08-14   11:04:07</Text>
                            </View>
                            <View style={styles.titleBody}>
                                <Text style={styles.title}>Transaction ID</Text>
                                <Text>User1464</Text>
                            </View>
                            <View style={styles.titleBody}>
                                <Text style={styles.title}>Amount</Text>
                                <Text>0.023BTC</Text>
                            </View>
                            <View style={styles.titleBody}>
                                <Text style={styles.title}>From Address</Text>
                                <Text>wWw45F56gr4Ffg3</Text>
                            </View>
                            <View style={styles.titleBody}>
                                <Text style={styles.title}>To Address</Text>
                                <Text>GFgrg45t4egfreg43</Text>
                            </View>
                            <View style={styles.titleBody}>
                                <Text style={styles.title}>Transaction Type</Text>
                                <Text>Deposit</Text>
                            </View>
                            <View style={styles.titleBody}>
                                <Text style={styles.title}>Status</Text>
                                <Text style={{
                                    color: this.state.response == 'Success' ? '#74D644' :
                                        this.state.response == 'Pending' ? '#E27100' : '#E20017'
                                }}>{this.state.response}</Text>
                            </View>

                            {
                                this.state.response === 'Pending' &&
                                <View style={styles.buttons}>
                                    <TouchableOpacity style={styles.approveButton}>
                                        <Text style={styles.buttonTitle}>Approve</Text>
                                    </TouchableOpacity>

                                    <TouchableOpacity style={styles.rejectButton}>
                                        <Text style={styles.buttonTitle}>Reject</Text>
                                    </TouchableOpacity>
                                </View>
                            }

                        </View>
                    </CardView>
                </View>
            </>
        )
    }
}

const styles = {
    coinTransactionView: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardViewDetail: {
        flex: 1,
        marginTop: 30,
        marginLeft: 25,
        marginRight: 25,
        width: ScreeWidth - 50,
    },
    title: {
        fontWeight: 'bold',
    },
    titleBody: {
        marginVertical: 5,
        marginHorizontal: 10,
    },
    approveButton: {
        justifyContent: 'center',
        alignItems: 'center',
        width: ScreeWidth - 250,
        height: 29,
        borderRadius: 20,
        backgroundColor: '#04D1AE',
    },
    rejectButton: {
        justifyContent: 'center',
        alignItems: 'center',
        width: ScreeWidth - 250,
        height: 29,
        borderRadius: 20,
        backgroundColor: '#F659B5',
    },
    buttons: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    buttonTitle: {
        color: 'white',
        fontWeight: 'bold',
    }
}

export default CoinTransactionDetail;