import React from 'react';
import { connect } from 'react-redux';
import {
    View,
    Text,
    StyleSheet,
} from 'react-native';
import CheckBox from '@react-native-community/checkbox';

import Actions from 'actions';
import AppButton from '../../components/button/AppButton'
import TextButton from '../../components/button/TextButton'
import FormInput from '../../components/input/FormInput';
import AppContainer from '../../components/common/AppContainer';
import CardBackground from '../../components/common/CardBackground';
import NavigationService from '../../navigator/NavigationService';
import Colors from '../../constants/Colors';
import AlertUtil from '../../utils/AlertUtil';
import ValidatorUtil from '../../utils/ValidatorUtil';
import Styles from '../../constants/Styles';

class FiatLogin extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            email: '',
            password: '',
            countryCode: '',
            country: '',

            isActivated: false,
            isKycSubmit: false,

            showLoading: false,
        };
    }

    componentDidMount() {
        if (__DEV__) {
            this.setState({
                email: 'world.hello@techtics.io',
                // email: 'kiwii.Test@techtics.io',
                password: 'Abcd`123'
                // email: 'kiwi_testing@techtics.io',
            })
        }
    }

    componentDidUpdate(prevProps) {
        const { getLoginRegisterData } = this.props;

        if (prevProps.getLoginRegisterData.isLoading && !getLoginRegisterData.isLoading) {
            const { data } = getLoginRegisterData;
            if (data && data.length != 0) {
                NavigationService.navigateToTab("FIAT");
            }
            this.setState({ showLoading: false })
        }
    }

    onContinuePress() {
        if (this.isValid()) {
            this.setState({ showLoading: true })
            const { email, password } = this.state;
            let data = {
                email,
                password
            }
            this.props.onLoginRegister(data)
        }
    }

    isValid() {
        const { email, password, isChecked } = this.state;
        let isValid = true;
        if (!email) isValid = false;
        if (!password) isValid = false;

        if (!isValid) {
            AlertUtil.showAttention("Please fill in all required fields")
        } else if (isValid && !ValidatorUtil.validateEmailFormat(email)) {
            AlertUtil.showAttention("Incorrect email format")
            isValid = false;
        } else if (isValid && !ValidatorUtil.validatePasswordFormat(password)) {
            AlertUtil.showAttention("Incorrect password format")
            isValid = false;
        } else if (!isChecked) {
            AlertUtil.showAttention("Please accept BOCT's Terms of Service and Privacy Policy")
            isValid = false
        };

        return isValid;
    }

    render() {
        const { isChecked } = this.state;
        return (
            <AppContainer
                enableToolbar
                toolbarTitle="login"
                enableScroll
                showLoading={this.state.showLoading}>

                <CardBackground animationType={'fadeInUpBig'}>
                    <Text style={styles.title}>Please enter your email address and your password.</Text>
                    <Text style={[styles.title, { paddingBottom: 24 }]}>If you do not have an account with us, we will register an account for you using your email and password.</Text>

                    <FormInput
                        title={'Email address'}
                        placeholder="Email address"
                        autoCapitalize='none'
                        value={this.state.email}
                        onChangeText={(email) => {this.setState({ email: email.trim() })}}
                    />

                    <FormInput
                        containerStyle={{marginTop: Styles.h16}}
                        title={'Password'}
                        placeholder="Password"
                        autoCapitalize='none'
                        secureTextEntry={true}
                        password={true}
                        value={this.state.password}
                        onChangeText={(password) => { this.setState({ password }) }}
                        note={'Must have at least 8 characters, 1 uppercase, 1 lowercase, and 1 number or special character'}
                        noteColor={ValidatorUtil.validatePasswordFormat(this.state.password)?'green':Colors.red}
                    />

                    <View style={{ flex: 1 }} />

                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', paddingRight: Styles.w12, paddingBottom: Styles.h12 }}>
                        <CheckBox
                            tintColor={{true: Colors.primary, false: Colors.primary}}
                            tintColors={{true: Colors.primary, false: Colors.primary}}
                            value={isChecked}
                            onValueChange={(isChecked) => this.setState({ isChecked })}
                        />
                        <View style={{ paddingHorizontal: Styles.w12 }}>
                            <Text style={{ fontSize: Styles.fs14}}>I accept BOCT's Terms of Service and Privacy Policy.</Text>
                        </View>
                    </View>

                    <AppButton
                        title="Continue"
                        containerStyle={{ backgroundColor: Colors.primary }}
                        onPress={() => { this.onContinuePress() }}
                    />

                    <TextButton
                        containerStyle={{padding: Styles.w4, marginTop: Styles.w4}}
                        onPress={() => NavigationService.navigate('ForgotPassword')}
                        title={'Forgot password'}
                        titleStyle={{textDecorationLine: "underline", color: Colors.primary}}
                    />

                </CardBackground>
            </AppContainer>
        )
    }
}

const styles = StyleSheet.create({
    title: {
        textAlign: 'center',
        padding: Styles.w4,
        color: Colors.black60,
        fontSize: Styles.fs14,
    },
})

const mapStateToProps = store => ({
    getLoginRegisterData: Actions.getLoginRegister(store),
});

const mapDispatchToProps = {
    onLoginRegister: Actions.loginRegister,
};

export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(FiatLogin);

