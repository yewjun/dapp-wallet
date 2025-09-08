import React from 'react';
import {
    View,
    Text,
    StyleSheet,
} from 'react-native';
import { connect } from 'react-redux';

import Actions from '../../actions';
import AppContainer from '../../components/common/AppContainer';
import FormInput from '../../components/input/FormInput';
import CardBackground from '../../components/common/CardBackground';
import AppButton from '../../components/button/AppButton';
import Colors from '../../constants/Colors';
import AlertUtil from '../../utils/AlertUtil';
import NavigationService from '../../navigator/NavigationService';

class FiatWithdraw extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            amount: 0,
            bank: '',
            account: '',

            showLoading: false,
        }
    }

    componentDidUpdate(prevProps) {
        const { getFiatWithdrawData } = this.props;

        if (prevProps.getFiatWithdrawData.isLoading && !getFiatWithdrawData.isLoading) {
            const { data } = getFiatWithdrawData;
            if (data) {
                console.log("data: ", data);
                if (data.status === "success") {
                    AlertUtil.showYes("Success", data.message,
                        "Done", () => {
                            NavigationService.navigateToTab("FIAT");
                        }
                    );
                }
            }
            this.setState({ showLoading: false });
        }
    }

    onConfirmPress() {
        if (this.isValid()) {
            const { amount, bank, account } = this.state;
            let data = {
                amount: `${amount}`,
                bank: bank,
                account: account,
            };
            AlertUtil.showYesNo("Confirm Deposit",
                `Withdraw ${amount} to ${bank} with account number ${account}?`,
                "Confirm", "Cancel", () => {
                    this.setState({ showLoading: true });
                    this.props.onFiatWithdraw(data);
                }
            )
        }
    }

    isValid() {
        const { amount, bank, account } = this.state;
        let isValid = true;

        if (!bank || !account) {
            AlertUtil.showAttention("Please fill in all required fields")
            isValid = false;
        } else if (isNaN(amount)) {
            AlertUtil.showAttention("Amount must be in numbers only")
            isValid = false;
        } else if (amount <= 0) {
            AlertUtil.showAttention("Please input an amount more than 0")
            isValid = false;
        };
        return isValid;
    }

    render() {
        return (
            <AppContainer
                enableToolbar
                toolbarTitle="Fiat Withdraw"
                enableScroll
                enableBack
                showLoading={this.state.showLoading}>

                <CardBackground animationType={'fadeInUpBig'}>
                    <FormInput
                        title={'Amount'}
                        containerStyle={{ marginVertical: 16 }}
                        placeholder={'Amount'}
                        keyboardType='number-pad'
                        value={this.state.amount}
                        onChangeText={(amount) => this.setState({ amount })}
                    />
                    <FormInput
                        title={'Bank Name'}
                        containerStyle={{ marginVertical: 16 }}
                        placeholder={'Bank name'}
                        value={this.state.bank}
                        onChangeText={(bank) => this.setState({ bank })}
                    />
                    <FormInput
                        title={'Account number'}
                        containerStyle={{ marginVertical: 16 }}
                        placeholder={'Account number'}
                        keyboardType='number-pad'
                        value={this.state.account}
                        onChangeText={(account) => this.setState({ account })}
                    />

                    <View style={{ flex: 1 }} />

                    <AppButton
                        title="Confirm"
                        containerStyle={{ backgroundColor: Colors.primary }}
                        onPress={() => { this.onConfirmPress() }}
                    />
                </CardBackground>
            </AppContainer>
        )
    }
}

const mapStateToProps = store => ({
    getFiatWithdrawData: Actions.getFiatWithdraw(store),
});

const mapDispatchToProps = {
    onFiatWithdraw: Actions.fiatWithdraw,
};

export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(FiatWithdraw);