import React, { Component } from 'react';
import { connect } from 'react-redux';
import Actions from '../../actions';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity
} from 'react-native';
import SmoothPinCodeInput from 'react-native-smooth-pincode-input';
import * as Animatable from 'react-native-animatable';

import NavigationService from '../../navigator/NavigationService';

import AppContainer from '../../components/common/AppContainer';
import AppButton from '../../components/button/AppButton';
import TextButton from '../../components/button/TextButton';
import InstructionHeader from '../common/InstructionHeader';
import PinCodeInput from '../common/PinCodeInput';
import AlertUtil from '../../utils/AlertUtil';

import { PIN_TYPE } from '../../constants/Constants';
import Styles from '../../constants/Styles';

class PersonalPin extends Component {
    constructor(props) {
        super(props);
        const { type } = this.props.route.params;
        this.state = {
            pin: '',
            type,
            showLoading: false,
        }
        this.handleValidation = this.handleValidation.bind(this);
    }

    componentDidMount() {
        if (__DEV__) this.setState({ pin: '123456' })
    }

    handleValidation = async () => {
        const { pin, type } = this.state;
        if (pin.length != 6) {
            AlertUtil.showAttention("Please key in 6 digit pin");
            this.setState({ pin: '' });
        } else {
            switch (type) {
                case PIN_TYPE.CREATE_WALLET:
                case PIN_TYPE.IMPORT_WALLET:
                    NavigationService.navigate("PersonalPinConfirm", { pin, type })
                    break
                case PIN_TYPE.LOGIN:
                    this.setState({ showLoading: true })
                    try {
                        // const {data} = this.props.getSeed;
                        // let cipher = data[ENCRYPTED_SEED]
                        // let seed = await decryptSeed(cipher);

                        // // initiate BTC service
                        // let bitcoinService = new BitcoinService(seed);
                        // // let ethService = new EthereumService(seed);
                        // // await ethService.import()

                        // // store services as global
                        // global.services = {
                        //     ...global.services,
                        //     [BITCOIN_SERVICE]: bitcoinService
                        // }
                        
                        // // get latest BTC wallet transactions
                        // await bitcoinService.refresh();

                        // // navigate to wallet home page
                        // NavigationService.navigate("DashboardTab");
                    } catch (err) {
                        AlertUtil.showAttention(err.message);
                    }
                    this.setState({ showLoading: false })
                    break
            }
        }
    }

    onResetPress = async () => {
        AlertUtil.showYesNo("Warning", 
            "All data on your device will be deleted\nYour wallet seed phrase will not be recovered once you proceed with this action.",
            "Ok", "Cancel", async () => {
                this.props.onLogout();
                await this.props.onResetSeed();
                this.props.onResetUserToken();
                NavigationService.reset('Login');
            }
        )
    }

    render() {
        const { type } = this.state;
        let isLogin = type === PIN_TYPE.LOGIN;
        return (
            <AppContainer
                enableToolbar
                enableColorToolbar
                enableBack
                enableColorBackground
                containerStyle={{ padding: Styles.w20 }}
                showLoading={this.state.showLoading}>

                <View style={styles.container}>
                    <InstructionHeader title={'PERSONAL PIN'}/>
                    <PinCodeInput
                        pin={this.state.pin}
                        onTextChange={(pin) => this.setState({ pin }, () => {
                            if (pin.length === 6) this.handleValidation()
                        })}
                    />
                </View>

                <Animatable.View animation={'fadeInUp'}>
                    <AppButton
                        title={isLogin ? "Submit" : "Next"}
                        onPress={this.handleValidation}
                    />
                    {isLogin && 
                    <TextButton
                        onPress={this.onResetPress}
                        title={'Create or Import Wallet'}
                        containerStyle={{marginTop: Styles.h8}}
                    />
                    }
                </Animatable.View>
            </AppContainer>
        )
    }
}

const styles = StyleSheet.create({
    container: {
        marginTop: Styles.w60,
        flex: 1,
        alignItems: 'center'
    },
})

const mapStateToProps = store => ({
    getSeed: Actions.getSeed(store)
});

const mapDispatchToProps = {
    onLogout: Actions.logout,
    onResetUserToken: Actions.resetUserToken,
    onResetSeed: Actions.resetSeed
};


export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(PersonalPin);