import React from 'react';
import {
    View,
    Text,
    StyleSheet,
} from 'react-native';
import { connect } from 'react-redux';
import Clipboard from '@react-native-community/clipboard';
import Toast from 'react-native-simple-toast';

import Actions from '../../actions';
import AppContainer from '../../components/common/AppContainer';
import FormInput from '../../components/input/FormInput';
import CardBackground from '../../components/common/CardBackground';
import OptionList from '../../components/option/OptionList';
import AppButton from '../../components/button/AppButton';
import ThemeButton from '../../components/button/ThemeButton';
import Colors from '../../constants/Colors';
import Styles from '../../constants/Styles';
import AlertUtil from '../../utils/AlertUtil';
import NavigationService from '../../navigator/NavigationService';

import { faDollarSign } from '@fortawesome/free-solid-svg-icons';

class FiatDeposit extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            amount: 0,
            bankFiat: [],
            selectedCurrency: {},
            selectedBank: {},
            currency: [],
            referenceNumber: '',

            showCurrency: false,
            showBank: false,
            showLoading: false,
        }
    }

    componentDidMount() {
        this.props.onFiatCurrency({ showBank: true });
        this.props.onUserDetails();
    }

    componentDidUpdate(prevProps) {
        const { getFiatCurrencyData, getUserDetailsData, getFiatDepositData } = this.props;

        if (prevProps.getFiatDepositData.isLoading && !getFiatDepositData.isLoading) {
            const { data } = getFiatDepositData;
            if (data) {
                if (data.status === "fail") {
                    AlertUtil.showError(data.message);
                } else {
                    AlertUtil.showYes("Success", "Deposit is pending",
                        "Done", () => {
                            NavigationService.navigateToTab("FIAT");
                        });
                }
            };
            this.setState({ showLoading: false });
        }

        if (prevProps.getUserDetailsData.isLoading && !getUserDetailsData.isLoading) {
            const { data } = getUserDetailsData;
            if (data) {
                this.setState({ referenceNumber: data.reference_number });
            }
        }

        if (prevProps.getFiatCurrencyData.isLoading && !getFiatCurrencyData.isLoading) {
            const { data } = getFiatCurrencyData;
            if (data) {
                let currency = data.map((item) => { return { name: item.symbol } });
                this.setState({ currency, bankFiat: data });
            }
        }
    }

    getSelectedBank() {
        const { bankFiat, selectedCurrency } = this.state;
        let selectedBank = bankFiat.filter(item => (item.symbol === selectedCurrency.name))[0].bank;
        this.setState({ selectedBank, showBank: true });
    }

    onDepositPress() {
        if (this.isValid()) {
            const { amount, referenceNumber, selectedBank, selectedCurrency } = this.state;
            let data = {
                amount: `${amount}`,
                bank_id: `${selectedBank.id}`,
                reference_number: referenceNumber,
                fiat_id: `${selectedBank.fiat_id}`,
            }
            AlertUtil.showYesNo("Confirm Deposit",
                `Deposit ${amount} ${selectedCurrency.name}?`,
                "Confirm", "Cancel",
                () => {
                    this.setState({ showLoading: true });
                    this.props.onFiatDeposit(data);
                }
            )
        }
    }

    isValid() {
        const { selectedCurrency, amount } = this.state;
        let isValid = true;

        if (Object.keys(selectedCurrency).length === 0 && selectedCurrency.constructor === Object) {
            AlertUtil.showAttention("Please select currency")
            isValid = false;
        } else if (isNaN(amount)) {
            AlertUtil.showAttention("Please input numbers only")
            isValid = false;
        } else if (amount <= 0) {
            AlertUtil.showAttention("Please input an amount more than 0")
            isValid = false;
        };
        return isValid;
    }

    _renderBankDetails() {
        return (
            <View>
                <View style={styles.bankContainer}>
                    <Text style={styles.bankTitle}>Bank name: </Text>
                    <Text style={styles.bankDetails}>{this.state.selectedBank.bank_name}</Text>

                    <Text style={[styles.bankTitle, { paddingTop: 14 }]}>Account name: </Text>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text style={styles.bankDetails}>{this.state.selectedBank.account_number}</Text>
                        <ThemeButton
                            containerStyle={{ width: Styles.w60, height: Styles.h30 }}
                            title='Copy'
                            onPress={() => {
                                Toast.show('Copied to clipboard');
                                Clipboard.setString(this.state.selectedBank.account_number);
                            }}
                        />
                    </View>

                    <Text style={[styles.bankTitle, { paddingTop: 14 }]}>Reference number: </Text>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Text style={[styles.bankDetails]}>{this.state.referenceNumber}</Text>
                        <ThemeButton
                            containerStyle={{ width: Styles.w60, height: Styles.h30 }}
                            title='Copy'
                            onPress={() => {
                                Toast.show('Copied to clipboard');
                                Clipboard.setString(this.state.referenceNumber);
                            }}
                        />
                    </View>
                </View>
                <Text style={[styles.bankDetails, { color: Colors.red, fontSize: Styles.fs14, marginHorizontal: 8 }]}>Note: Please quote this reference number in your transaction.</Text>
            </View>
        )
    }

    render() {
        return (
            <AppContainer
                enableToolbar
                toolbarTitle="Fiat Deposit"
                enableScroll
                enableBack
                showLoading={this.state.showLoading}>

                <OptionList
                    optionList={this.state.currency}
                    show={this.state.showCurrency}
                    onItemSelected={(currency) => this.setState({ selectedCurrency: currency, showCurrency: false }, () => { this.getSelectedBank() })}
                    onClosePress={() => this.setState({ showCurrency: false })}
                />

                <CardBackground animationType={'fadeInUpBig'}>
                    <FormInput
                        title={'Currency'}
                        value={this.state.selectedCurrency.name}
                        inputPress={() => this.setState({ showCurrency: true })}
                        actionIcon={faDollarSign}
                        actionIconPress={() => this.setState({ showCurrency: true })}
                    />

                    <FormInput
                        title={'Amount'}
                        containerStyle={{ marginVertical: 16 }}
                        placeholder={'Amount'}
                        keyboardType='number-pad'
                        value={this.state.amount}
                        onChangeText={(amount) => this.setState({ amount })}
                    />

                    {this.state.showBank && this._renderBankDetails()}

                    <View style={{ flex: 1 }} />

                    <AppButton
                        title="Confirm"
                        containerStyle={{ backgroundColor: Colors.primary }}
                        onPress={() => { this.onDepositPress() }}
                    />
                </CardBackground>
            </AppContainer>
        )
    }
}

const styles = StyleSheet.create({
    bankContainer: {
        borderWidth: 1,
        borderColor: Colors.black20,
        borderRadius: 6,
        padding: 6,
        paddingVertical: 10
    },
    bankTitle: {
        padding: 4,
        fontSize: Styles.fs14,
        color: Colors.black60,
    },
    bankDetails: {
        padding: 4,
        fontSize: Styles.fs18,
    },

})


const mapStateToProps = store => ({
    getFiatCurrencyData: Actions.getFiatCurrency(store),
    getUserDetailsData: Actions.getUserDetails(store),
    getFiatDepositData: Actions.getFiatDeposit(store),
});

const mapDispatchToProps = {
    onFiatCurrency: Actions.fiatCurrency,
    onUserDetails: Actions.userDetails,
    onFiatDeposit: Actions.fiatDeposit,
};

export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(FiatDeposit);