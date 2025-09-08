import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Linking
} from 'react-native';
import moment from 'moment';

import Colors from '../../constants/Colors';
import Styles from '../../constants/Styles';


const TransactionItemView = ({ item, data, link }) => {
    let date = item.datetime ? moment(item.datetime*1000).format('DD/MM/YYYY') : 'Pending';
    let time = item.datetime ? moment(item.datetime*1000).format('HH:mm:ss') : '';
    let amount = (item.amount/ (10**data.coinDp)) + ' ' + data.symbol;
    
    return (
        <TouchableOpacity style={styles.container}
            onPress={() => Linking.openURL(`${link}/${item.tx_id}`)}>
            <View style={{ flex: 1 }}>
                <Text>{date} {time}</Text>
                <Text style={{ color: Colors.primaryDark }}>Address: {item.opponent_address} </Text>
            </View>

            <View style={{ flex: 0.6, alignItems: 'flex-end' }}>
                <Text>{item.type.toUpperCase()}</Text>
                <Text>{amount}</Text>
            </View>
        </TouchableOpacity>
    )
}


const styles = StyleSheet.create({
    container: {
        marginHorizontal: Styles.w14, 
        marginBottom: Styles.h4, 
        flexDirection: 'row', 
        padding: Styles.w6, 
        backgroundColor: Colors.blue20, 
        borderRadius: 6
    }
})

export default TransactionItemView;