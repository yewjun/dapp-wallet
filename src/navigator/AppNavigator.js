import 'react-native-gesture-handler';
import * as React from 'react';
import { View, Image, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { navigationRef } from '../navigator/NavigationService';

import Splash from '../containers/Splash';
import SplashCont from '../containers/SplashCont';
import Login from '../containers/auth/Login';
import Encryption from '../containers/auth/Encryption';
import Registration from '../containers/auth/Registration';
import ActivateAccount from '../containers/auth/ActivateAccount';
import ForgotPassword from '../containers/auth/ForgotPassword';
import KycSubmit from '../containers/auth/KycSubmit';

import Wallet from '../containers/wallet/Wallet';
import Coins from '../containers/wallet/Coin';
import CoinList from '../containers/wallet/CoinList';
import Deposit from '../containers/wallet/Deposit';
import Withdraw from '../containers/wallet/Withdraw';
import Swap from '../containers/wallet/Swap';
import ConfirmSwap from '../containers/wallet/ConfirmSwap';
import Transaction from '../containers/wallet/Transaction';
import ScanQR from '../containers/wallet/ScanQR';

import DApp from '../containers/dapp/DApp';

import Fiat from '../containers/fiat/Fiat';
import NewFiat from '../containers/fiat/NewFiat';
import FiatKyc from '../containers/fiat/FiatKyc';
import FiatActivateAccount from '../containers/fiat/FiatActivateAccount';
import FiatDeposit from '../containers/fiat/FiatDeposit';
import FiatWithdraw from '../containers/fiat/FiatWithdraw';

import Staking from '../containers/staking/Staking';
import ConfirmStake from '../containers/staking/ConfirmStake';
import ConfirmClaim from '../containers/staking/ConfirmClaim';

import Profile from '../containers/profile/Profile';
import Security from '../containers/profile/Security';
import AccountDetails from '../containers/profile/AccountDetails';

import PersonalPin from '../containers/phrase/PersonalPin';
import PersonalPinConfirm from '../containers/phrase/PersonalPinConfirm';
import RecoveryPhrase from '../containers/phrase/RecoveryPhrase';
import RecoveryPhraseVerify from '../containers/phrase/RecoveryPhraseVerify';

import ImportWallet from '../containers/import/ImportWallet';
import Colors from '../constants/Colors';
import Styles from '../constants/Styles';


const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();
//const Drawer = createDrawerNavigator();


function DashboardTab() {
    return (
        <Tab.Navigator screenOptions={({ route }) => ({
            tabBarIcon: ({ focused, color, size }) => {
                let imageUrl;
                let title;
                if (route.name === 'WALLET') {
                    imageUrl = require('../assets/appBarIcon/walletIcon.png');
                    title = "WALLET";
                } else if (route.name === 'FIAT') {
                    imageUrl = require('../assets/appBarIcon/buyCryptoIcon.png');
                    title = "FIAT";
                } else if (route.name === 'DAPP') {
                    imageUrl = require('../assets/appBarIcon/dappIcon.png');
                    title = "D'APP";
                } else if (route.name === 'STAKING') {
                    imageUrl = require('../assets/appBarIcon/stakingIcon.png');
                    title = "STAKING";
                } else if (route.name === 'PROFILE') {
                    imageUrl = require('../assets/appBarIcon/profileIcon.png');
                    title = "PROFILE";
                }

                let iconSize = Styles.w22 < 20 ? 20 : Styles.w22;
                return (
                    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                        <Image source={imageUrl} style={{ height: iconSize, tintColor: color }} resizeMode='contain' />
                        <Text style={{ marginTop: Styles.h4, color, fontSize: Styles.fs10 }}>{title}</Text>
                    </View>)
            },
        })}
            tabBarOptions={{
                showLabel: false,
                activeTintColor: Colors.black,
                inactiveTintColor: Colors.black40,
            }}>
            <Tab.Screen name="WALLET" component={Wallet} />
            <Tab.Screen name="FIAT" component={NewFiat} />
            {/* <Tab.Screen name="DAPP" component={DApp} />
            <Tab.Screen name="STAKING" component={Staking} /> */}
            <Tab.Screen name="PROFILE" component={Profile} />
        </Tab.Navigator>

    )
}

function AppNavigator() {
    return (
        <NavigationContainer ref={navigationRef}>
            <Stack.Navigator screenOptions={horizontalAnimation}>
                <Stack.Screen
                    name="Splash"
                    component={Splash}
                />
                <Stack.Screen
                    name="SplashCont"
                    component={SplashCont}
                />
                <Stack.Screen
                    name="DashboardTab"
                    component={DashboardTab}
                />
                {/* <Stack.Screen
                    name="Wallet"
                    component={Wallet}
                /> */}
                {/* <Stack.Screen
                    name="Fiat"
                    component={Fiat}
                />
                <Stack.Screen
                    name="DApp"
                    component={DApp}
                />
                <Stack.Screen
                    name="Staking"
                    component={Staking}
                />
                <Stack.Screen
                    name="Profile"
                    component={Profile}
                /> */}
                <Stack.Screen
                    name="Login"
                    component={Login}
                />
                <Stack.Screen
                    name="Registration"
                    component={Registration}
                />
                <Stack.Screen
                    name="ActivateAccount"
                    component={ActivateAccount}
                />
                <Stack.Screen
                    name="ForgotPassword"
                    component={ForgotPassword}
                />
                <Stack.Screen
                    name="KycSubmit"
                    component={KycSubmit}
                />
                <Stack.Screen
                    name="ImportWallet"
                    component={ImportWallet}
                />
                <Stack.Screen
                    name="PersonalPinConfirm"
                    component={PersonalPinConfirm}
                />
                <Stack.Screen
                    name="PersonalPin"
                    component={PersonalPin}
                />
                <Stack.Screen
                    name="RecoveryPhrase"
                    component={RecoveryPhrase}
                />
                <Stack.Screen
                    name="RecoveryPhraseVerify"
                    component={RecoveryPhraseVerify}
                />
                <Stack.Screen
                    name="AccountDetails"
                    component={AccountDetails}
                />
                <Stack.Screen
                    name="FiatKyc"
                    component={FiatKyc}
                />
                <Stack.Screen
                    name="FiatActivateAccount"
                    component={FiatActivateAccount}
                />
                <Stack.Screen
                    name="FiatDeposit"
                    component={FiatDeposit}
                />
                <Stack.Screen
                    name="FiatWithdraw"
                    component={FiatWithdraw}
                />

                {/* <Stack.Screen
                    name="WalletHome"
                    component={WalletHome}
                /> */}

                <Stack.Screen
                    name="Coin"
                    component={Coins}
                />
                <Stack.Screen
                    name="Withdraw"
                    component={Withdraw}
                />
                <Stack.Screen
                    name="ConfirmClaim"
                    component={ConfirmClaim}
                />
                <Stack.Screen
                    name="ConfirmStake"
                    component={ConfirmStake}
                />
                <Stack.Screen
                    name="Deposit"
                    component={Deposit}
                />
                <Stack.Screen
                    name="Transaction"
                    component={Transaction}
                />
                <Stack.Screen
                    name="Swap"
                    component={Swap}
                />
                <Stack.Screen
                    name="ScanQR"
                    component={ScanQR}
                />
                <Stack.Screen
                    name="Security"
                    component={Security}
                />
                {/* <Stack.Screen
                    name="ConfirmSwap"
                    component={ConfirmSwap}
                />
                <Stack.Screen
                    name="Encryption"
                    component={Encryption}
                />
               
                <Stack.Screen
                    name="CoinTransaction"
                    component={CoinTransaction}
                />
                <Stack.Screen
                    name="CoinTransactionDetail"
                    component={CoinTransactionDetail}
                />
                <Stack.Screen
                    name="CoinList"
                    component={CoinList}
                /> */}

            </Stack.Navigator>
        </NavigationContainer>
    )
}

const horizontalAnimation = {
    headerShown: false,
    gestureDirection: 'horizontal',
    cardStyleInterpolator: ({ current, layouts }) => {
      return {
        cardStyle: {
          transform: [
            {
              translateX: current.progress.interpolate({
                inputRange: [0, 1],
                outputRange: [layouts.screen.width, 0],
              }),
            },
          ],
        },
      };
    },
  };

export default AppNavigator;