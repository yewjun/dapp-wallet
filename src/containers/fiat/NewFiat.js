import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';
import { connect } from 'react-redux';
import moment from 'moment';

import Actions from '../../actions';
import AppContainer from '../../components/common/AppContainer';
import NavigationService from '../../navigator/NavigationService';
import Colors from '../../constants/Colors';
import AlertUtil from '../../utils/AlertUtil';

import FiatLogin from './FiatLogin';
import FiatWallet from './FiatWallet';
import FiatActivateAccount from './FiatActivateAccount';
import Styles from '../../constants/Styles';

class NewFiat extends Component {

    constructor(props) {
        super(props);
        this.state = {
            kycStatus: '',
            isLoggedIn: false,
            isAccActivated: true,
            buyCryptoEnabled: false,
            sellCryptoEnabled: false,

            showLoading: false,
        }
    }
    
    componentDidUpdate(prevProps){
        const { getUserTokenData } = this.props;

        if(prevProps.getUserTokenData !== getUserTokenData){
            if (!getUserTokenData.data) {
                this.setState({
                    kycStatus: '',
                    isLoggedIn: false,
                    isAccActivated: true,
                    buyCryptoEnabled: false,
                    sellCryptoEnabled: false,
                })
            }
        }
    }

    componentDidMount() {
        const { getUserTokenData, getLoginRegisterData } = this.props;
        if (getUserTokenData.data) {
            let lastLoggedIn = getUserTokenData.date;
            let today = moment();
            if (today.diff(lastLoggedIn, 'months') >= 1) {
                this.props.onResetUserToken();
                this.setState({ isLoggedIn: false });
            } else {
                this.setState({ isLoggedIn: true })
            }
        }

        if (getLoginRegisterData.data) {
            if (getLoginRegisterData.data.activated === 'false') {
                this.setState({ isAccActivated: false });
            }
        }

        this.props.navigation.addListener(
            'focus',
            () => {
                const { getUserTokenData, getLoginRegisterData } = this.props;

                if (getUserTokenData.data) {
                    let lastLoggedIn = getUserTokenData.date;
                    let today = moment();
                    if (today.diff(lastLoggedIn, 'months') >= 1) {
                        this.props.onResetUserToken();
                        this.setState({ isLoggedIn: false });
                    } else {
                        this.setState({ isLoggedIn: true })
                    }
                }

                if (getLoginRegisterData.data) {
                    if (getLoginRegisterData.data.activated === 'false') {
                        this.setState({ isAccActivated: false });
                    }
                }
            }
        );
    }

    onBuyCryptoPress = () => {
        const { isLoggedIn, kycStatus } = this.state;
        const { getLoginRegisterData } = this.props;

        if (isLoggedIn) {
            const { data } = getLoginRegisterData;
            if (data && data.activated === "false") {
                NavigationService.navigate("FiatActivateAccount", data)
            } else if (kycStatus === "approved") {
                this.setState({ buyCryptoEnabled: true });
            } else if (kycStatus === "not_submit" || kycStatus === "rejected") {
                NavigationService.navigate('FiatKyc');
            } else if (kycStatus === "pending") {
                AlertUtil.showAttention("Your KYC is pending for approval.")
            }
        }
    }

    render() {
        const { isLoggedIn, isAccActivated } = this.state;

        return (
            <View style={styles.container}>
                {isLoggedIn ? isAccActivated ?
                    <FiatWallet />
                    :
                    <FiatActivateAccount />
                    :
                    <FiatLogin />
                }
            </View>
        )
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        marginVertical: Styles.w10,
    },
    imgContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: Styles.w8,
    },
    title: {
        fontSize: Styles.fs14,
        color: Colors.black70,
        marginVertical: Styles.h5
    },

})

const mapStateToProps = store => ({
    getLogoutData: Actions.getLogout(store),
    getUserTokenData: Actions.getUserToken(store),
    getLoginRegisterData: Actions.getLoginRegister(store),
});

const mapDispatchToProps = {
    onResetUserToken: Actions.resetUserToken,
};

export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(NewFiat);

