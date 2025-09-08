import React from 'react';
import { connect } from 'react-redux';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
} from 'react-native';

import Actions from 'actions';
import AppButton from '../../components/button/AppButton'
import CardBackground from '../../components/common/CardBackground';
import FormInput from '../../components/input/FormInput';
import AppContainer from '../../components/common/AppContainer';
import NavigationService from '../../navigator/NavigationService';
import Colors from '../../constants/Colors';
import AlertUtil from '../../utils/AlertUtil';
import Styles from '../../constants/Styles';

class ForgotPassword extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            email: '',
            showLoading: false,
        };
    }

    componentDidMount() {
        if (__DEV__) {
            this.setState({
                email: 'keewei@techtics.io',
            })
        }
    }

    componentDidUpdate(prevProps) {
        const { getResetPasswordData } = this.props;

        if (prevProps.getResetPasswordData.isLoading && !getResetPasswordData.isLoading) {
            const { data } = getResetPasswordData;
            if (data && data.length != 0) {
                AlertUtil.showAttention(data.message);
                NavigationService.pop(1)
            }
            this.setState({ showLoading: false })
        }
    }

    onContinuePress() {
        // if (this.isValid()) {
        this.setState({ showLoading: true })
        const { email } = this.state;
        let data = {
            email
        }
        this.props.onResetPassword(data)
        // }
    }

    render() {
        return (
            <AppContainer
                enableToolbar
                enableBack
                toolbarTitle="Forgot Password"
                showLoading={this.state.showLoading}>

                <CardBackground animationType={'fadeInUpBig'}>
                    <Text style={styles.title}>Please enter your email address that you have registered with.</Text>
                    <Text style={[styles.title, { paddingBottom: Styles.w24 }]}>A link will be sent to your email to reset your password.</Text>

                    <FormInput
                        title={'Email address'}
                        placeholder="Email address"
                        autoCapitalize='none'
                        value={this.state.email}
                        onChangeText={(email) => {this.setState({ email })}}
                    />

                    <View style={{ flex: 1 }} />

                    <AppButton
                        title="Continue"
                        containerStyle={{ backgroundColor: Colors.primary }}
                        onPress={() => { this.onContinuePress() }}
                    />
                </CardBackground>

            </AppContainer>
        )
    }
}

const styles = StyleSheet.create({
    title: {
        textAlign: 'center',
        padding: 4,
        color: Colors.black60,
        fontSize: Styles.fs14
    },
    inputTitle: {
        paddingTop: Styles.h8,
        fontSize: Styles.fs16,
    },
    input: {
        borderRadius: 6,
        borderWidth: 1,
        borderColor: Colors.black20,
        // flex: 1,
        fontSize: Styles.fs16,
        padding: Styles.w8,
        marginVertical: Styles.w8
    }
})

export const CountryPickerTheme = {
    primaryColor: Colors.black20,
    // primaryColorVariant: Colors.primary,
    backgroundColor: Colors.appBackground,
    // onBackgroundTextColor: Colors.black30,
    fontSize: 16,
    filterPlaceholderTextColor: Colors.black70,
    activeOpacity: 0.7,
}

const mapStateToProps = store => ({
    getResetPasswordData: Actions.getResetPassword(store),
});

const mapDispatchToProps = {
    onResetPassword: Actions.resetPassword,
};


export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(ForgotPassword);
