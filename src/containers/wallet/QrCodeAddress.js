import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faCaretDown } from '@fortawesome/free-solid-svg-icons';
import Styles from '../../constants/Styles';
import Colors from '../../constants/Colors';

const QrCodeAddress = (props) => {
    let item = props.selectedAddress;
    let enableSelect = props.enableSelect;

    if (item){
        let label = item.label && item.label.length > 0? item.label: '-'
        return (
            <View style={styles.container}>
                <QRCode
                    value={item.address}
                    size={Styles.w240}
                />
                <View style={{ marginTop: Styles.h24 }}>
                    <Text style={styles.title}>Label</Text>
                    <Text style={[styles.address, { marginTop: Styles.h4 }]}>{label}</Text>

                    <TouchableOpacity
                        onPress={props.onShowAddressPress}
                        disabled={!enableSelect}
                        style={styles.addressContainer}>
                        <View style={styles.addressTitleContainer}>
                            <Text style={[styles.title, { marginHorizontal: Styles.w6 }]}>Wallet Address</Text>
                            {enableSelect && <FontAwesomeIcon icon={faCaretDown} size={Styles.w20} style={{ alignItems: 'center' }} />}
                        </View>
                    </TouchableOpacity>
                    <Text style={styles.address}>{item.address}</Text>
                </View>
            </View>
        )
    }
    else return null;
}

const styles = StyleSheet.create({
    container: {
        margin: Styles.w20,
        alignItems: 'center',
        justifyContent: 'center'
    },
    address: {
        textAlign: 'center',
        fontSize: Styles.fs18,
        paddingHorizontal: Styles.w4,
    },
    addressContainer: {
        flexDirection: 'row', 
        marginTop: Styles.h24, 
        marginBottom: Styles.h8, 
        width: '100%',
    },
    addressTitleContainer: {
        flex: 1, 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'center',
    },
    title: {
        fontSize: Styles.fs18,
        textAlign: 'center',
        color: Colors.black40,
    },
})

export default QrCodeAddress;