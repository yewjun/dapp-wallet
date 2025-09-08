import React, { Component, setState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    TextInput
} from 'react-native';

import AppContainer from '../../components/common/AppContainer';
import Colors from '../../constants/Colors';
import CardBody from '../../components/cardView/CardBody';
import QRCode from 'react-native-qrcode-svg';
import Styles from '../../constants/Styles';



class AccountDetails extends Component {

    constructor(props) {
        super(props);
        this.state = {
            default: true,
            compability: false,
            legacy: false
        }
    }

    onPressDefault = () => {
        this.setState({
            default: true,
            compability: false,
            legacy: false
        })
    }

    onPressCompability = () => {
        this.setState({
            default: false,
            compability: true,
            legacy: false

        })
    }

    onPressLegacy = () => {
        this.setState({
            default: false,
            compability: false,
            legacy: true

        })
    }

    render() {
        return (
            <AppContainer
                enableToolbar
                enableBack
                enableScroll
                toolbarTitle="Account details">

                <CardBody
                    containerStyle={{margin: Styles.w20, borderRadius: 20}}
                    color={Colors.primary}>

                    <View style={styles.container}>
                        <View>
                            <Text style={styles.title}>Public Key</Text>
                            <Text style={styles.text}>0xghjhgkdsfjaygbnm16527632549714gsahl
                            hshux2713523gvasy23vds6c7sd576aerqbu
                            0xghjhgkdsfjaygbnm16527632549714gsahl
                                    hshux2713523gvasy23vds6</Text>
                            <Text style={styles.warning}>Sharing your public key will allow anybody to
                                    view your balance and transaction history.</Text>
                        </View>

                        <View style={{ marginTop: Styles.h10 }}>
                            <Text style={styles.title}>Derivation Path (BIP32)</Text>
                            <Text style={styles.text}>M/89H/0H/0H</Text>
                        </View>

                        <View style={styles.buttonContainer}>
                            <TouchableOpacity
                                style={[styles.button, { backgroundColor: this.state.default ? Colors.primary : '#F0F3F5' }]}
                                onPress={this.onPressDefault}>
                                <Text style={[styles.buttonText, { color: this.state.default ? Colors.white : Colors.black50 }]}>DEFAULT</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.button, { backgroundColor: this.state.compability ? Colors.primary : '#F0F3F5' }]}
                                onPress={this.onPressCompability}>
                                <Text style={[styles.buttonText, { color: this.state.compability ? Colors.white : Colors.black50 }]}>COMPABILITY</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.button, { backgroundColor: this.state.legacy ? Colors.primary : '#F0F3F5' }]}
                                onPress={this.onPressLegacy}>
                                <Text style={[styles.buttonText, { color: this.state.legacy ? Colors.white : Colors.black50 }]}>LEGACY</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={{ alignItems: 'center', marginTop: Styles.h16 }}>
                            <QRCode
                                value="0xghjhgkdsfjaygbnm16527632549714gsahl
                            hshux2713523gvasy23vds6c7sd576aerqbu
                            0xghjhgkdsfjaygbnm16527632549714gsahl
                                    hshux2713523gvasy23vds6"
                                getRef={(c) => (this.svg = c)}
                                size={Styles.w200}
                            />
                        </View>


                    </View>


                </CardBody>
            </AppContainer>
        )
    }
}



const styles = StyleSheet.create({

    container: {
        flex: 1,
        margin: Styles.w20,
    },
    title: {
        color: Colors.black40,
        marginBottom: Styles.h6,
        fontSize: Styles.fs18,
    },

    warning: {
        color: Colors.red,
        paddingVertical: Styles.w10
    },

    text: {
        fontSize: Styles.fs16
    },

    buttonContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: Styles.w10
    },

    button: {
        margin: Styles.w6,
        paddingHorizontal: Styles.w10,
        paddingVertical: Styles.h6,
        borderRadius: 6,
        minWidth: Styles.w100
    },
    buttonText: {
        textAlign: 'center',
        fontSize: Styles.fs14,
    }
})

export default AccountDetails;