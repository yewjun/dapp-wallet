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
import DateTimePicker from '@react-native-community/datetimepicker';
import * as Animatable from 'react-native-animatable';
import CountryPicker, { CountryModalProvider } from 'react-native-country-picker-modal';
import moment from 'moment';

import Actions from 'actions';
import AppButton from '../../components/button/AppButton'
import AppContainer from '../../components/common/AppContainer';
import CardBackground from '../../components/common/CardBackground';
import NavigationService from '../../navigator/NavigationService';
import Colors from '../../constants/Colors';
import AlertUtil from '../../utils/AlertUtil';
import Styles from '../../constants/Styles';


class ActivateAccount extends React.Component {
    constructor(props) {
        super(props);
        console.log("props: ", this.props.route.params)
        this.state = {
            name: '',
            birthday: new Date(),
            countryCode: '',
            country: '',

            isCountryOpen: false,
            showDatePicker: false,
            toggleCheckBoxAge: false,

            showLoading: false,
        };
    }

    componentDidMount() {
        if (__DEV__) {
            this.setState({
                name: 'Kiwi'
            })
        }
    }

    componentDidUpdate(prevProps) {
        const { getActivateAccountData, getKycStatusData } = this.props;

        if (prevProps.getKycStatusData.isLoading && !getKycStatusData.isLoading) {
            const { data } = getKycStatusData;
            if (data) {
                if (data.kyc_status === "not_submit") {
                    NavigationService.navigate('KycSubmit')
                } else if (data.kyc_status === "pending") {
                    console.log("I am pending kyc")
                    NavigationService.pop(4)
                } else {
                    NavigationService.pop(4)
                }
            }
            this.setState({ showLoading: false })
        }

        if (prevProps.getActivateAccountData.isLoading && !getActivateAccountData.isLoading) {
            const { data } = getActivateAccountData;
            if (data) {
                AlertUtil.showAttention("Activate account success!")
                // NavigationService.pop(2)
                this.props.onKycStatus();
            }
            this.setState({ showLoading: false })
        }
    }

    onContinuePress() {
        if (this.isValid()) {
            this.setState({ showLoading: true })
            const { name, birthday } = this.state;
            let data = {
                name,
                birthday: moment(birthday).format('YYYY-MM-DD')
            }
            this.props.onActivateAccount(data)
        }
    }

    isValid() {
        const { name, birthday } = this.state;
        let isValid = true;
        let today = moment();
        let age = moment(today).diff(birthday, 'years');
        console.log("Age: ", age)

        if (!name) {
            isValid = false;
        }
        if (age < 18) {
            isValid = false;
            AlertUtil.showAttention("User needs to be at least 18 years of age.")
        }
        return isValid;
    }

    render() {
        const { name, birthday, country, countryCode, isCountryOpen, toggleCheckBoxAge, showDatePicker } = this.state;
        return (

            <AppContainer
                enableToolbar={true}
                toolbarTitle="Activate account"
                showLoading={this.state.showLoading}>

                <CardBackground animationType={'fadeInUpBig'}>
                    <Text style={[styles.subtitle, { paddingBottom: Styles.h24 }]}>Please enter your name and date of birth.</Text>

                    <Text style={styles.inputTitle}>Full name</Text>
                    <TextInput
                        placeholder="Full Name"
                        style={styles.input}
                        value={name}
                        onChangeText={(name) => {
                            this.setState({ name })
                        }}
                    />

                    <Text style={styles.inputTitle}>Date of birth</Text>
                    <Text style={[styles.subtitle, { textAlign: 'left', paddingLeft: 0 }]}>Date of birth must match your ID document.</Text>
                    <DateTimePicker
                        style={{ paddingVertical: Styles.w24 }}
                        value={birthday}
                        onChange={(event, birthday) => {
                            this.setState({ birthday }, () => { console.log("birthday: ", this.state.birthday) })
                        }}
                    />


                    <Text style={styles.inputTitle}>Country or region where you live</Text>
                    <View style={{ borderRadius: 6, borderWidth: 1, borderColor: Colors.black20, marginVertical: Styles.w8 }}>
                        <CountryPicker
                            countryCode={countryCode}
                            theme={{ ...CountryPickerTheme, onBackgroundTextColor: countryCode.length > 0 || isCountryOpen ? Colors.black : Colors.black70 }}
                            containerButtonStyle={{ padding: Styles.w8, paddingVertical: country.length === 0 ? Platform.OS === "ios" ? 10 : 14 : Platform.OS === "ios" ? 0 : 12 }}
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

                    <View style={{ flex: 1 }} />

                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', paddingRight: Styles.w12, paddingVertical: Styles.w12}}>
                        <CheckBox
                            disabled={false}
                            value={toggleCheckBoxAge}
                        />
                        <Text style={{ textAlign: 'center', paddingHorizontal: Styles.w12}}>I certify that I am 18 years of age or older.</Text>
                    </View>

                    <AppButton
                        title="Activate"
                        containerStyle={{ backgroundColor: Colors.primary }}
                        onPress={() => { this.onContinuePress() }}
                    />


                </CardBackground>
                <View />

            </AppContainer>
        )
    }
}

const styles = StyleSheet.create({
    subtitle: {
        textAlign: 'center',
        padding: Styles.w4,
        color: Colors.black60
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
        marginVertical: Styles.w8,
    }
})

export const CountryPickerTheme = {
    primaryColor: Colors.black20,
    // primaryColorVariant: Colors.primary,
    backgroundColor: Colors.appBackground,
    // onBackgroundTextColor: Colors.black30,
    fontSize: Styles.fs16,
    filterPlaceholderTextColor: Colors.black70,
    activeOpacity: 0.7,
}

const mapStateToProps = store => ({
    getActivateAccountData: Actions.getActivateAccount(store),
    getKycStatusData: Actions.getKycStatus(store),
});

const mapDispatchToProps = {
    onActivateAccount: Actions.activateAccount,
    onKycStatus: Actions.kycStatus,
};


export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(ActivateAccount);

