import React from 'react';
import { connect } from 'react-redux';
import {
    View,
    Text,
    Image,
    StyleSheet,
    TextInput,
} from 'react-native';
import CheckBox from '@react-native-community/checkbox';
import * as Animatable from 'react-native-animatable';
import CountryPicker, { CountryModalProvider } from 'react-native-country-picker-modal';
import Styles from '../../constants/Styles';

import Actions from 'actions';
import AppButton from '../../components/button/AppButton'
import AppContainer from '../../components/common/AppContainer';
import NavigationService from '../../navigator/NavigationService';
import Colors from '../../constants/Colors';
import AlertUtil from '../../utils/AlertUtil';
import { TouchableOpacity } from 'react-native-gesture-handler';

class Registration extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            email: '',
            password: '',
            countryCode: '',
            country: '',

            isCountryOpen: false,
            toggleCheckBoxToC: false,
            toggleCheckBoxAge: false,
            isActivated: false,
            isKycSubmit: false,

            showLoading: false,
        };
    }

    componentDidMount() {
        if (__DEV__) {
            this.setState({
                email: 'keewei@techtics.io',
                password: 'Abcd`123'
                // email: 'kiwi_testing@techtics.io',
                // email: 'jinsheng@techtics.io',
                // password: 'ketjinsheng'
            })
        }
    }

    componentDidUpdate(prevProps) {
        const { getLoginRegisterData, getKycStatusData } = this.props;

        if (prevProps.getKycStatusData.isLoading && !getKycStatusData.isLoading) {
            const { data } = getKycStatusData;
            if (data) {
                if (data.kyc_status === "not_submit") {
                    NavigationService.navigate('KycSubmit')
                } else if (data.kyc_status === "pending") {
                    // console.log("I am pending kyc")
                    NavigationService.goBack();
                } else {
                    NavigationService.goBack();
                }
            }
            this.setState({ showLoading: false })
        }

        if (prevProps.getLoginRegisterData.isLoading && !getLoginRegisterData.isLoading) {
            const { data } = getLoginRegisterData;
            if (data && data.length != 0) {
                this.setState({ isActivated: data.activated }, () => {
                    if (this.state.isActivated === "false") {
                        NavigationService.navigate("ActivateAccount", data)
                    } else {
                        this.props.onKycStatus();
                    }
                })
            }
            this.setState({ showLoading: false })
        }

    }

    onContinuePress() {
        // if (this.isValid()) {
        this.setState({ showLoading: true })
        const { email, password } = this.state;
        let data = {
            email,
            password
        }
        this.props.onLoginRegister(data)
        // }
    }

    // isValid() {
    //     const { email, password } = this.state;
    //     let isValid = true;
    //     if (!email) {
    //         isValid = false;
    //     }
    //     if (!password) {
    //         isValid = false;
    //     }
    //     return isValid;
    // }

    render() {
        const { country, countryCode, isCountryOpen, toggleCheckBoxToC, toggleCheckBoxAge } = this.state;
        return (

            <AppContainer
                enableToolbar={true}
                // enableBack={true}
                toolbarTitle="Login"
                showLoading={this.state.showLoading}
            >

                <Animatable.View style={styles.container} animation={'fadeInUpBig'}>
                    <Text style={styles.subtitle}>Please enter your email address and your password.</Text>
                    <Text style={[styles.subtitle, { paddingBottom: 24 }]}>If you do not have an account with us, we will register an account for you using your email and password.</Text>

                    <Text style={styles.inputTitle}>Email address</Text>
                    <TextInput
                        placeholder="Email address"
                        autoCapitalize='none'
                        style={styles.input}
                        value={this.state.email}
                        onChangeText={(email) => {
                            this.setState({ email })
                        }}
                    />

                    <Text style={styles.inputTitle}>Password</Text>
                    <TextInput
                        placeholder="Password"
                        autoCapitalize='none'
                        secureTextEntry={true}
                        password={true}
                        style={styles.input}
                        value={this.state.password}
                        onChangeText={(password) => {
                            this.setState({ password })
                        }}

                    />
                    <Text style={[styles.subtitle, { paddingBottom: 16 }]}>Must have at least 8 characters, 1 uppercase, 1 lowercase, and 1 number or special character</Text>

                    {/* <Text style={styles.inputTitle}>Country or region where you live</Text>
                    <View style={{ borderRadius: 6, borderWidth: 1, borderColor: Colors.black20, marginVertical: 8 }}>
                        <CountryPicker
                            countryCode={countryCode}
                            theme={{ ...CountryPickerTheme, onBackgroundTextColor: countryCode.length > 0 || isCountryOpen ? Colors.black : Colors.black70 }}
                            containerButtonStyle={{ padding: 8, paddingVertical: country.length === 0 ? Platform.OS === "ios" ? 10 : 14 : Platform.OS === "ios" ? 0 : 12 }}
                            withFilter={true}
                            onOpen={() => { this.setState({ isCountryOpen: true }) }}
                            onClose={() => { this.setState({ isCountryOpen: false }) }}
                            withCountryNameButton={true}
                            withCallingCode={false}
                            onSelect={country => {
                                this.setState({
                                    countryCode: country.cca2,
                                    country: country.name,
                                })
                            }}
                        />
                    </View>
 */}
                    <View style={{ flex: 1 }} />

                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', padding: 12 }}>
                        <CheckBox
                            // disabled={true}
                            value={toggleCheckBoxAge}
                        />
                        <View style={{ paddingHorizontal: 12 }}>
                            <Text style={{ textAlign: 'center' }}>I accept BOCT's Terms of Service and </Text>
                            <Text style={{ textAlign: 'center' }}>Privacy Policy.</Text>
                        </View>
                    </View>

                    <AppButton
                        title="Continue"
                        containerStyle={{ backgroundColor: Colors.primary }}
                        onPress={() => { this.onContinuePress() }}
                    />
                    <TouchableOpacity
                        onPress={() => NavigationService.navigate('ForgotPassword')}
                        style={{ height: 36, justifyContent: 'center' }}>
                        <Text style={{ textAlign: "center", textDecorationLine: "underline", color: Colors.primary, marginVertical: 4 }}>Forgot password</Text>
                    </TouchableOpacity>

                </Animatable.View>
                <View />

            </AppContainer>
        )
    }
}

const styles = StyleSheet.create({
    subtitle: {
        textAlign: 'center',
        padding: 4,
        color: Colors.black60
    },
    container: {
        flex: 1,
        position: 'relative',
        backgroundColor: 'white',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        shadowColor: 'rgb(150, 150, 150)',
        shadowOffset: { width: 1, height: 1 },
        shadowOpacity: 1,
        shadowRadius: 2,
        elevation: 8,
        padding: 24
    },
    inputTitle: {
        paddingTop: 8,
        fontSize: 16,
    },
    input: {
        borderRadius: 6,
        borderWidth: 1,
        borderColor: Colors.black20,
        // flex: 1,
        fontSize: 16,
        padding: 8,
        marginVertical: 8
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
    getLoginRegisterData: Actions.getLoginRegister(store),
    getKycStatusData: Actions.getKycStatus(store),
});

const mapDispatchToProps = {
    onLoginRegister: Actions.loginRegister,
    onKycStatus: Actions.kycStatus,
};


export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(Registration);

