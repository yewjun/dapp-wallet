import React, { Component } from 'react';
import { connect } from 'react-redux';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity
} from 'react-native';
import Modal from "react-native-modal";
import SmoothPinCodeInput from 'react-native-smooth-pincode-input';
import Clipboard from '@react-native-community/clipboard';
import Toast from 'react-native-simple-toast';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faTimes } from '@fortawesome/free-solid-svg-icons';
import Actions from 'actions';

import { exportSeed } from '../../utils/Authentication';
import {ENCRYPTED_SEED, CIPHER_PIN} from '../../constants/Constants';

import ThemeButton from '../../components/button/ThemeButton';
import Colors from '../../constants/Colors';
import Styles from '../../constants/Styles';

const COUNT_DOWN_TIMER = 60;

class ExportWallet extends Component {
    constructor(props) {
        super(props);
        this.state = {
            pin: '',
            seedPhrases: '',
            error: '',
            timer: COUNT_DOWN_TIMER,
        }
    }

    startTimer = () => {
        this.clockCall = setInterval(() => {
        this.decrementClock();
        }, 1000);
    }
    
    decrementClock = () => {  
        this.setState((prevstate) => ({ 
            timer: prevstate.timer-1 
        }), () => {
            if(this.state.timer === 0) {
                clearInterval(this.clockCall)
                this.setState({timer: COUNT_DOWN_TIMER,
                    pin: '',
                    seedPhrases: ''})
            }
        })
    };
    
    componentWillUnmount() {
        clearInterval(this.clockCall);
    }

    async onExportSeedPress() {
        const { pin } = this.state;
        const {data} = this.props.getSeed;
        console.log('data pin', data)
        let encryptedSeed = data[ENCRYPTED_SEED]
        let cipherPin = data[CIPHER_PIN]
        try{
            let seed = await exportSeed(pin, encryptedSeed, cipherPin);
            this.startTimer();
            this.setState({ 
                seedPhrases: seed,
                error: ''
            });
        } catch(err){
            this.setState({
                error: 'Incorrect Pin',
                // error: err.message,
                seedPhrases: '',
            })
        }
    }

    onClosePress = () => {
        if(this.props.onClosePress) this.props.onClosePress();
        clearInterval(this.clockCall);
        this.setState({
            pin: '',
            seedPhrases: '',
            timer: COUNT_DOWN_TIMER,
        })
        
    }

    _renderHeader(){
        return (
            <View style={styles.headerContainer}>
                <View style={{ padding: 8 }}>
                    {this.state.timer === COUNT_DOWN_TIMER?
                        <View style={{ width: Styles.w24 }} />
                        :
                        <Text style={{ width: Styles.w24, color: Colors.white}}>{this.state.timer}</Text>
                    }
                </View>
                <Text style={styles.headerTitle}>Export Seed Phrases</Text>
                <TouchableOpacity
                    onPress={this.onClosePress}
                    style={{ padding: Styles.w8 }}>
                    <FontAwesomeIcon icon={faTimes} color={Colors.white70} size={Styles.w24} />
                </TouchableOpacity>
            </View>
        )
    }

    _renderPersonalPin(){
        return (
            <View>
                <Text style={[styles.title, {marginBottom: Styles.h12}]}>Please enter your personal pin</Text>
                <SmoothPinCodeInput
                    value={this.state.pin}
                    codeLength={6}
                    cellSize={Styles.w48}
                    password mask="﹡"
                    cellStyleFocused={styles.containerCodePinFocused}
                    cellStyle={styles.containerCodePin}
                    textStyle={{ fontSize: Styles.fs18, textAlign: 'center', color: Colors.black90 }}
                    keyboardType="numeric"
                    onTextChange={(pin) => this.setState({ pin }, () => {
                        if (pin.length === 6) this.onExportSeedPress()
                    })}
                />
                {this.state.error.length > 0 && 
                    <Text style={{fontSize: Styles.fs12, textAlign: 'center', color: Colors.red, marginTop: 8}}>{this.state.error}</Text>
                }
            </View>
        )
    }

    _renderSeedPhrases(){
        const { seedPhrases } = this.state;
        return (
            <View>
                <Text style={styles.title}>12 Seed Phrases</Text>
                <Text style={styles.value}>{seedPhrases}</Text>
                <ThemeButton
                    containerStyle={{marginTop: Styles.h12}}
                    title='Copy'
                    onPress={() => {
                        Toast.show('Copied to clipboard');
                        Clipboard.setString(seedPhrases);
                    }}
                />
            </View>
        )
    }

    render() {
        const {data} = this.props.getSeed;
        const { seedPhrases } = this.state;
        return (
            <Modal isVisible={this.props.show}>
                <View style={{ width: '100%' }}>
                    {this._renderHeader()}
                    <View style={styles.bodyContainer}>
                        {seedPhrases.length > 0 ?
                            this._renderSeedPhrases()
                            :
                            this._renderPersonalPin()
                        }
                    </View>
                </View>
            </Modal>
        )
    }
}



const styles = StyleSheet.create({
    headerContainer: {
        flexDirection: 'row', 
        backgroundColor: Colors.primaryDark, 
        alignItems: 'center',
        borderTopRightRadius: 8, 
        borderTopLeftRadius: 8
    },
    headerTitle: {
        flex: 1, 
        color: Colors.white, 
        fontSize: Styles.fs16, 
        textAlign: 'center',
    },
    bodyContainer: {
        alignItems: 'center', 
        padding: Styles.w16, 
        backgroundColor: Colors.white,
        borderBottomRightRadius: 8, 
        borderBottomLeftRadius: 8
    },
    title: {
        color: Colors.black, 
        fontSize: Styles.fs16, 
        fontWeight: 'bold',
        textAlign: 'center',
    },
    value: {
        color: Colors.black80, 
        fontSize: Styles.fs16, 
        textAlign: 'center', 
        marginTop: Styles.h8
    },
    containerCodePinFocused: {
        borderColor: Colors.primaryLighter,
        borderWidth: Styles.w2,
    },
    containerCodePin: {
        flex: 1,
        backgroundColor: Colors.black10,
        marginHorizontal: Styles.w4,
        borderRadius: 6,
    },
})

const mapStateToProps = store => ({
    getSeed: Actions.getSeed(store)
});

const mapDispatchToProps = {
};

export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(ExportWallet);
