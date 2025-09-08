import React from 'react';
import { connect } from 'react-redux';
import {
    View,
    Text,
    Image,
    StyleSheet,
    TextInput,
    TouchableOpacity,
} from 'react-native';
import CheckBox from '@react-native-community/checkbox';
import DateTimePickerModal from "react-native-modal-datetime-picker";
import * as Animatable from 'react-native-animatable';
import CountryPicker, { CountryModalProvider } from 'react-native-country-picker-modal';
import moment from 'moment';

import Actions from 'actions';
import AppButton from '../../components/button/AppButton'
import AppContainer from '../../components/common/AppContainer';
import FormInput from '../../components/input/FormInput';
import CardBackground from '../../components/common/CardBackground';
import NavigationService from '../../navigator/NavigationService';
import Colors from '../../constants/Colors';
import AlertUtil from '../../utils/AlertUtil';
import Styles from '../../constants/Styles';


class FiatActivateAccount extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            name: '',
            birthday: new Date(),
            countryCode: '',
            country: '',

            isDatePickerVisible: false,
            isCountryOpen: false,
            showDatePicker: false,
            isChecked: false,

            showLoading: false,
        };
    }

    componentDidMount() {
        if (__DEV__) {
            this.setState({
                name: 'Alwin'
            })
        }
    }

    componentDidUpdate(prevProps) {
        const { getActivateAccountData } = this.props;

        if (prevProps.getActivateAccountData.isLoading && !getActivateAccountData.isLoading) {
            const { data } = getActivateAccountData;
            if (data && data.length != 0) {
                console.log("data: ", data)
                AlertUtil.showYes("Success", "Activate account success!",
                    "Yes", () => {
                        NavigationService.navigateToTab("FIAT");
                    })
            }
            this.setState({ showLoading: false })
        }
    }

    onContinuePress() {
        if (this.isValid()) {
            // this.setState({ showLoading: true })
            const { name, birthday } = this.state;
            let data = {
                name,
                birthday: moment(birthday).format('YYYY-MM-DD')
            }
            this.props.onActivateAccount(data)
        }
    }

    isValid() {
        const { name, birthday, country, isChecked } = this.state;
        let isValid = true;
        let today = moment();
        let age = moment(today).diff(birthday, 'years');
        // console.log("Age: ", age)

        if (!name) {
            isValid = false;
        }
        if (!country) {
            isValid = false;
        }
        if (!isValid) {
            AlertUtil.showAttention("Please fill in all required fields")
        } else if (isValid && age < 18) {
            isValid = false;
            AlertUtil.showAttention("User needs to be at least 18 years of age.")
        } else if (isValid && !isChecked) {
            isValid = false;
            AlertUtil.showAttention("Please confirm that you are 18 years of age or older.")
        }
        return isValid;
    }

    render() {
        const { name, country, countryCode, isCountryOpen, isChecked } = this.state;
        return (
            <AppContainer
                enableToolbar
                toolbarTitle="activate account"
                enableScroll
                showLoading={this.state.showLoading}>


                <CardBackground animationType={'fadeInUpBig'}>
                    <Text style={[styles.title, { paddingBottom: 24 }]}>Please enter your name and date of birth to activate your account.</Text>

                    <FormInput
                        title={'Full legal name'}
                        placeholder="Full Name"
                        value={name}
                        onChangeText={(name) => {this.setState({ name })}}
                    />

                    <FormInput
                        containerStyle={{marginTop: Styles.h20}}
                        title={'Date of birth'}
                        value={moment(this.state.birthday).format('YYYY-MM-DD')}
                        inputPress={() => this.setState({ isDatePickerVisible: true })}
                        note={'Date of birth must match your ID document'}
                    />

                    <FormInput 
                        containerStyle={{marginTop: Styles.h20}}
                        title={'Country or region where you live'}>
                        <CountryPicker
                            countryCode={countryCode}
                            theme={{ ...CountryPickerTheme, onBackgroundTextColor: countryCode.length > 0 || isCountryOpen ? Colors.black : Colors.black70 }}
                            containerButtonStyle={{ paddingHorizontal: Styles.w8, paddingVertical: country.length === 0 ? Platform.OS === "ios" ? Styles.h10 : Styles.h6 : 0 }}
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
                    </FormInput>

                    <DateTimePickerModal
                        isVisible={this.state.isDatePickerVisible}
                        mode="date"
                        onConfirm={(date) => { this.setState({ isDatePickerVisible: false, birthday: new Date(date) }) }}
                        onCancel={() => { this.setState({ isDatePickerVisible: false }) }}
                    />

                    <View style={{ flex: 1 }} />

                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', padding: Styles.w12 }}>
                        <CheckBox
                            value={isChecked}
                            onValueChange={(isChecked) => this.setState({ isChecked })}
                        />
                        <Text style={{ textAlign: 'center', fontSize: Styles.fs14, marginLeft: Styles.w12}}>I certify that I am 18 years of age or older.</Text>
                    </View>

                    <AppButton
                        title="Activate"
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
        fontSize: Styles.fs14,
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
)(FiatActivateAccount);

