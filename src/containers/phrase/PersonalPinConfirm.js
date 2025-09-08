import React, { Component } from 'react';
import { connect } from 'react-redux';
import Actions from '../../actions';
import {
    View,
    StyleSheet
} from 'react-native';
import SmoothPinCodeInput from 'react-native-smooth-pincode-input';
import * as Animatable from 'react-native-animatable';

import AppContainer from '../../components/common/AppContainer';
import AppButton from '../../components/button/AppButton';
import InstructionHeader from '../common/InstructionHeader';
import PinCodeInput from '../common/PinCodeInput';
import NavigationService from '../../navigator/NavigationService';

import AlertUtil from '../../utils/AlertUtil';

import { PIN_TYPE } from '../../constants/Constants';
import Styles from '../../constants/Styles';

class PersonalPinConfirm extends Component {
    constructor(props) {
        super(props);
        const { type, pin } = this.props.route.params;
        this.state = {
            confirmPin: '',
            pin,
            type,
        }
        this.handleValidation = this.handleValidation.bind(this);
    }

    componentDidMount() {
        if (__DEV__) {
            this.setState({
                confirmPin: '123456',
            })
        }
    }

    handleValidation = async () => {
        const { confirmPin, pin } = this.state;
        if (confirmPin.length != 6) {
            AlertUtil.showAttention("Please key in 6 digit pin");
            this.setState({ confirmPin: '' });
        } else if (pin !== confirmPin) {
            AlertUtil.showAttention("Confirm pin is not same with pin");
            this.setState({ confirmPin: '' });
        } else {
            switch (this.state.type) {
                case PIN_TYPE.CREATE_WALLET:
                    NavigationService.navigate("RecoveryPhrase", { pin })
                    break
                case PIN_TYPE.IMPORT_WALLET:
                    NavigationService.navigate("ImportWallet", { pin });
                    break
                case PIN_TYPE.LOGIN:
                    break
            }
        }
    }

    render() {
        return (
            <AppContainer
                enableToolbar
                enableColorToolbar
                enableBack
                enableColorBackground
                containerStyle={{ padding: Styles.w20 }}>

                <View style={styles.container}>
                    <InstructionHeader title={'CONFIRM PERSONAL PIN'}/>
                    <PinCodeInput
                        pin={this.state.confirmPin}
                        onTextChange={(confirmPin) => this.setState({ confirmPin }, () => {
                            if (confirmPin.length === 6) this.handleValidation()
                        })}
                    />
                </View>

                <Animatable.View animation={'fadeInUp'}>
                    <AppButton
                        title="Continue"
                        onPress={this.handleValidation}
                    />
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
};


export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(PersonalPinConfirm);