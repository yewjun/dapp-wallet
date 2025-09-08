import React from 'react';
import {
    View,
    Text,
    Image,
    StyleSheet,
} from 'react-native';
import * as Animatable from 'react-native-animatable';

import AppButton from '../../components/button/AppButton'
import AppContainer from '../../components/common/AppContainer';
import NavigationService from '../../navigator/NavigationService';
import Colors from '../../constants/Colors';
import { PIN_TYPE } from '../../constants/Constants';
import BitcoinService from "../../services/refactor/BitcoinService";
import TronService from "../../services/refactor/TronService";
// import { WithdrawDTO, WithdrawalAddress } from "../../models/Ethereum/refactor/WithdrawDTO";
// import { WithdrawDTO, WithdrawalAddress } from "../../models/Tron/refactor/WithdrawDTO";
import Address from '../../models/refactor/Address';
import Unspent from '../../models/refactor/Unspent';
import Wallet from '../../models/refactor/Wallet';
import Styles from '../../constants/Styles';
import EthereumService from '../../services/refactor/EthereumService';

const logoTitle = require('../../assets/logoTitle.png');
const Login = (props) => {
    return (
        <AppContainer
            enableColorBackground={true}
            enableToolbar={false}
            containerStyle={styles.container}>

            <Animatable.View style={{ alignItems: 'center', padding: 30 }}
                animation={'fadeIn'} delay={100}>
                <Image source={logoTitle} style={{height: Styles.p85, width: Styles.p85}}/>
                {/* <Text style={styles.title}>to Your Designation Destination!</Text> */}
            </Animatable.View>

            <View>
                <AppButton
                    onPress={() => { NavigationService.navigate('PersonalPin', { type: PIN_TYPE.CREATE_WALLET }) }}
                    title='Create Wallet'
                />
                {__DEV__ &&
                    <>
                        <AppButton
                            onPress={async () => {
                                let ethereumService = new EthereumService("reveal man culture nominee tag abuse keen behave refuse warfare crisp thunder valve knock unique try fold energy torch news thought access hawk table");
                                // let bitcoinService = new BitcoinService("reveal man culture nominee tag abuse keen behave refuse warfare crisp thunder valve knock unique try fold energy torch news thought access hawk table");
                                // await bitcoinService.bootstrap();
                                // await Promise.all([
                                //     bitcoinService.import(0), ethereumService.import(0)
                                // ]);
                                // await ethereumService.bootstrap();
                                // await ethereumService.import(0);
                                // console.log("Refresh", await ethereumService.refresh(0));
                                // console.log(await ethereumService.addToken("0x7E0480Ca9fD50EB7A3855Cf53c347A1b4d6A2FF5"));
                                let coinDao = new CoinDao();
                                // console.log(await coinDao.getAll());
                                let walletDao = new WalletDao();
                                let addressDao = new AddressDao();
                                let wallets = await walletDao.getAll();
                                let transactionDao = new TransactionDao();
                                let transactions = await transactionDao.getAll();
                                let addresses = await addressDao.getAll();
                                let sql = "SELECT Wallets.*, Addresses.address FROM Wallets INNER JOIN Addresses ON Wallets.address_id = Addresses.id WHERE Wallets.balance > 0";
                                console.log(await addressDao.executeSql(sql));
                                // let withdrawDTO = new WithdrawDTO();
                                // withdrawDTO.setFromAddress("0xF86953AC84d5d4229F2b81afE4F2103b83091848");
                                // withdrawDTO.addWithdrawalAddress(new WithdrawalAddress("0xf4cE69e79Dc95FF2d0Fc5A686eba2f2Dd3f24d9a", 10000000000000000));
                                // withdrawDTO.addWithdrawalAddress(new WithdrawalAddress("0xf4cE69e79Dc95FF2d0Fc5A686eba2f2Dd3f24d9a", 20000000000000000));
                                // console.log("Estimated fee: ", await ethereumService.createWithdrawal(withdrawDTO, 8));
                                // console.log(await ethereumService.withdraw());
                                // ethereumService.addEventListener("withdraw", async data => {
                                //     console.log(data);
                                //     console.log("Transactions", await transactionDao.getAll());
                                //     console.log("Wallet", await walletDao.getAll());
                                // });
                            }}
                            title="Step 1"
                        />
                        <AppButton
                            onPress={async () => {
                                let tronService = new TronService("reveal man culture nominee tag abuse keen behave refuse warfare crisp thunder valve knock unique try fold energy torch news thought access hawk table");
                                await tronService.addToken('TK8rVX1E7ZB7KfFa7BfzNJyQzWfHouqGVr')
                                // let tronService = new TronService("involve scrub enable mosquito step young butter actress ask claim able hat");
                                // let ethereumService = new EthereumService("reveal man culture nominee tag abuse keen behave refuse warfare crisp thunder valve knock unique try fold energy torch news thought access hawk table");
                                // await tronService.import();
                                // await tronService.refresh();
                                // let withdrawDTO = new WithdrawDTO();
                                // withdrawDTO.setFromAddress("TQnvQCgkN9xbmqSrfakkWFt6BNL9XwNM2J");
                                // withdrawDTO.addWithdrawalAddress(new WithdrawalAddress("TWF4GdMigWG5AMsH4cbPbe97x3D8udBnsX", 10));
                                // let res = await tronService.withdraw(withdrawDTO, 9);
                                // console.log('button res', res)
                                // console.log("Refresh", await ethereumService.refresh(0));
                                // let walletDao = new WalletDao();
                                // let addressDao = new AddressDao();
                                // let wallets = await walletDao.getAll();
                                // let transactionDao = new TransactionDao();
                                // let transactions = await transactionDao.getAll();
                                // let addresses = await addressDao.getAll();
                                // // console.log("Address", addresses);
                                // // console.log(await ethereumService._getLatestPath("m/44'/1'/0'/1/"));
                                // // console.log("Wallet", wallets);
                                // wallets = wallets.filter(w => w.balance > 0);
                                // console.log("Wallet", wallets);
                                // console.log("Transaction", transactions);
                                // // console.log("Refresh", await ethereumService.refresh(0));
                            }}
                            title="Import"
                        />
                        <AppButton
                            onPress={async () => {
                                let bitcoinService = this.state.bitcoinService;
                                bitcoinService.refresh(0);
                            }}
                            title="Refresh"
                        />
                    </>
                }

                <AppButton
                    onPress={() => {
                        // NavigationService.navigate('ImportWallet', {type: PIN_TYPE.IMPORT_WALLET})
                        NavigationService.navigate('PersonalPin', { type: PIN_TYPE.IMPORT_WALLET })
                    }}
                    containerStyle={{ marginVertical: Styles.w20 }}
                    title='Import Wallet'
                />
            </View>

            <View />
        </AppContainer>
    )
}

const styles = StyleSheet.create({
    container: {
        justifyContent: 'space-around',
        padding: 30,
    },
    title: {
        color: Colors.white,
        fontSize: Styles.fs18,
        paddingTop: Styles.h40,
        textAlign: 'center',
    },
})

export default Login;