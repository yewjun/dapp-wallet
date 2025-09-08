import React from 'react';
import {
    View,
    Text,
    ActivityIndicator,
    Image,
    StyleSheet,
} from 'react-native';
import { connect } from 'react-redux';
import * as Animatable from 'react-native-animatable';

import Actions from '../actions';
import AppContainer from '../components/common/AppContainer';
import Colors from '../constants/Colors';
import NavigationService from '../navigator/NavigationService';

import BitcoinService from '../services/refactor/BitcoinService';
import EthereumService from '../services/refactor/EthereumService';
import { BITCOIN_SERVICE, ETHEREUM_SERVICE, TRON_SERVICE, ENCRYPTED_SEED, PIN_TYPE } from '../constants/Constants';
import { decryptSeed } from '../utils/Authentication';
import AlertUtil from '../utils/AlertUtil';
import { colors } from 'react-native-elements';
import { Dimensions } from 'react-native';
import Svg, {
    Line,
} from 'react-native-svg';

import CoinDao from "../dao/CoinDao";
import AddressDao from "../dao/AddressDao";
import TransactionDao from "../dao/TransactionDao";
import UnspentDao from "../dao/UnspentDao";
import WalletDao from "../dao/WalletDao";
import NetworkDao from "../dao/NetworkDao";
import {
    ADDRESS, 
    TRANSACTION, 
    WALLET, 
    UNSPENT, 
    COIN, 
    NETWORK
} from '../constants/Constants'
import SqliteService from '../services/refactor/SqliteService';
import Styles from '../constants/Styles';
import TronService from '../services/refactor/TronService';

const logoTitle = require('../assets/home.png');

const { width } = Dimensions.get('window');

class SplashCont extends React.Component {

    componentDidMount() {
        setTimeout(async () => {

            let addressDao = new AddressDao();
            let transactionDao = new TransactionDao();
            let walletDao = new WalletDao();
            let unspentDao = new UnspentDao();
            let coinDao = new CoinDao();
            let networkDao = new NetworkDao();

            global.dao = {
                ...global.dao, 
                [ADDRESS]: addressDao,
                [TRANSACTION]: transactionDao,
                [WALLET]: walletDao,
                [UNSPENT]: unspentDao,
                [COIN]: coinDao,
                [NETWORK]: networkDao
            }

            await SqliteService._init();

            try {
                // await this.props.onResetSeed();
                // await SqliteService.bootstrap()
                const {data} = this.props.getSeed;
                if (Boolean(data)) {
                    // NavigationService.reset("PersonalPin", { type: PIN_TYPE.LOGIN })
                    const {data} = this.props.getSeed;
                    let cipher = data[ENCRYPTED_SEED]
                    let seed = await decryptSeed(cipher);

                    // initiate service
                    let bitcoinService   = new BitcoinService(seed);
                    let ethereumService = new EthereumService(seed);
                    let tronService = new TronService(seed);

                    // store services as global
                    global.services = {
                        ...global.services,
                        [BITCOIN_SERVICE]: bitcoinService,
                        [ETHEREUM_SERVICE]: ethereumService,
                        [TRON_SERVICE]: tronService,
                    }
                    
                    // get latest wallet transactions
                    bitcoinService.refresh();
                    ethereumService.refresh();
                    tronService.refresh();

                    // navigate to wallet home page
                    this.props.onPinType({ type: PIN_TYPE.LOGIN })
                    NavigationService.navigate("DashboardTab");
                } else {
                    NavigationService.reset("Login");
                    this.props.onResetUserToken();
                }
            } catch (err) {
                AlertUtil.showAttention(err.message);
                // AlertUtil.showAttention("Something went wrong, please restart the app!");
            }
        }, 1000);
    }

    render() {
        return (
            <AppContainer
                enableColorBackground={true}
                enableToolbar={false}
                containerStyle={styles.container}>

                <Animatable.View style={{ alignItems: 'center', justifyContent: 'center', width: '100%' }} animation={'fadeInDown'}>
                    <Svg height="60%" width="100%">
                        <Line x1="0" y1="0" x2="100%" y2="80%" stroke={Colors.title} strokeWidth="3" />
                    </Svg>
                    <Image
                        style={styles.img}
                        source={logoTitle}
                    />
                    <Text style={styles.title}>Base on Credit Token</Text>
                    <Text style={styles.subtitle}>Digital Money</Text>
                    <Text style={[styles.subtitle, {textAlign: 'center'}]}>for <Text style={{ color: Colors.title }}>Cross Border Payment,</Text>{'\n'} to your designation destination</Text>
                </Animatable.View>

                <ActivityIndicator size="large" color={Colors.accent} style={{ marginTop: 30 }} />

            </AppContainer>
        )
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',

    },
    title: {
        color: Colors.white,
        fontSize: Styles.fs28,
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: Styles.h22
    },
    subtitle: {
        color: Colors.white,
        fontSize: Styles.fs18,
    },
    img: {
        position: 'absolute',
        top: Styles.h140,
        height: Styles.w120,
        width: Styles.w120,
    }
})

const mapStateToProps = store => ({
    getAppLanguageData: Actions.getAppLanguage(store),
    getSeed: Actions.getSeed(store)
});

const mapDispatchToProps = {
    onResetUserToken: Actions.resetUserToken,
    onResetSeed: Actions.resetSeed,
    onPinType: Actions.pinType,
};

export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(SplashCont);

