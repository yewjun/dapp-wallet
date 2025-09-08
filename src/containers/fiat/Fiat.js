// import React, { Component } from 'react';
// import {
//     View,
//     Text,
//     StyleSheet,
//     TouchableOpacity,
//     Image,
// } from 'react-native';
// import { connect } from 'react-redux';
// import * as Animatable from 'react-native-animatable';
// import { FlatList } from 'react-native-gesture-handler';
// import moment from 'moment';

// import Actions from '../../actions';
// import AppContainer from '../../components/common/AppContainer';
// import CoinCardSecond from '../../components/cardView/CoinCardSecond';
// import BuyCryptoView from './BuyCryptoView';
// import IconTitleButton from './IconTitleButton';
// import NavigationService from '../../navigator/NavigationService';
// import Colors from '../../constants/Colors';
// import AlertUtil from '../../utils/AlertUtil';

// const walletBitcoin = require('../../assets/wallet/walletBitcoin.png');
// const buyCrypto = require('../../assets/wallet/buyCrypto.png');
// const sellCrypto = require('../../assets/wallet/sellCrypto.png');
// const exchangeCrypto = require('../../assets/buyCrypto/exchangeCrypto.png');

// class BuyCrypto extends Component {

//     constructor(props) {
//         super(props);
//         this.state = {
//             kycStatus: '',
//             isLoggedIn: false,
//             buyCryptoEnabled: false,
//             sellCryptoEnabled: false,
//         }
//     }

//     componentDidMount() {
//         const { getUserTokenData } = this.props;

//         if (getUserTokenData.data) {
//             let lastLoggedIn = getUserTokenData.date;
//             let today = moment();
//             if (today.diff(lastLoggedIn, 'months') >= 1) {
//                 this.props.onResetUserToken();
//                 this.setState({ isLoggedIn: false });
//             } else {
//                 this.setState({ isLoggedIn: true }, () => {
//                     this.props.onKycStatus();
//                 })
//             }
//         }

//         this.props.navigation.addListener(
//             'focus',
//             () => {
//                 const { getUserTokenData } = this.props;

//                 if (getUserTokenData.data) {
//                     let lastLoggedIn = getUserTokenData.date;
//                     let today = moment();
//                     if (today.diff(lastLoggedIn, 'months') >= 1) {
//                         this.props.onResetUserToken();
//                         this.setState({ isLoggedIn: false });
//                     } else {
//                         this.setState({ isLoggedIn: true }, () => {
//                             this.props.onKycStatus();
//                         })
//                     }
//                 }
//             }
//         );
//     }

//     componentDidUpdate(prevProps) {
//         const { getKycStatusData } = this.props;

//         if (prevProps.getKycStatusData.isLoading && !getKycStatusData.isLoading) {
//             const { data } = getKycStatusData;
//             if (data && data.length != 0) {
//                 this.setState({ kycStatus: data.kyc_status })
//             }
//         }
//     }

//     _renderTransaction = ({ item, index }) => {
//         return (
//             <TouchableOpacity
//                 style={{ marginHorizontal: 14, marginVertical: 2, flexDirection: 'row', padding: 6, backgroundColor: Colors.blue20, borderRadius: 6 }}
//             >
//                 <View style={{ flex: 1 }}>
//                     <View style={{ flexDirection: 'row', paddingBottom: 4 }}>
//                         <Text>{moment(item.dateTime).format('DD/MM/YYYY')}</Text>
//                         <Text style={{ marginLeft: 8 }}>{moment(item.dateTime).format('HH:mm:ss')}</Text>
//                     </View>
//                     <Text style={{ color: Colors.primaryDark }}>Address: - </Text>
//                 </View>

//                 <View style={{ flex: 0.6, alignItems: 'flex-end' }}>
//                     <Text>{item.action.toUpperCase()}</Text>
//                     <Text>{item.amount + ' ' + data.symbol}</Text>
//                 </View>
//             </TouchableOpacity>
//         )
//     }

//     onBuyCryptoPress = () => {
//         const { isLoggedIn, kycStatus } = this.state;

//         if (isLoggedIn && kycStatus === "submit") {
//             this.setState({ buyCryptoEnabled: !this.state.buyCryptoEnabled });
//         } else if (isLoggedIn && kycStatus === "not_submit") {
//             NavigationService.navigate('KycSubmit');
//         } else if (!isLoggedIn) {
//             NavigationService.navigate('Registration')
//         } else if (isLoggedIn && kycStatus === "pending") {
//             AlertUtil.showAttention("Your KYC is pending for approval.")
//         }
//     }

//     render() {
//         const { isLoggedIn } = this.state;
//         return (
//             <AppContainer
//                 enableToolbar={true}
//                 toolbarTitle="fiat">

//                 <View style={styles.container}>
//                     <CoinCardSecond
//                         image={walletBitcoin}
//                         coinName="USD"
//                         price="000,0000.00"
//                         priceUsd="$ 000.00"
//                     />

//                     <View style={styles.buttonContainer}>
//                         <IconTitle
//                             title={'Buy Crypto'}
//                             icon={buyCrypto}
//                             backgroundColor={Colors.tiffanyBlue}
//                             onPress={this.onBuyCryptoPress}
//                         />
//                         <IconTitle
//                             title={'Sell Crypto'}
//                             icon={sellCrypto}
//                             backgroundColor={Colors.purpleDark}
//                         // onPress={() => { isLoggedIn ? NavigationService.navigate('Profile') : NavigationService.navigate('Registration') }}
//                         />
//                     </View>

//                     <View style={{ marginBottom: 10, borderBottomWidth: 1, borderBottomColor: Colors.black20 }} />

//                     {!this.state.buyCryptoEnabled && !this.state.sellCryptoEnabled &&
//                         <Animatable.View style={{ flex: 1 }} animation={'fadeInUp'}>
//                             <Text style={{ color: Colors.primaryDark, fontSize: 18, fontWeight: '500', marginBottom: 10 }}>TRANSACTION</Text>
//                             {/* <FlatList
//                                 renderItem={this._renderTransaction}
//                                 data={transactions}
//                                 showsVerticalScrollIndicator={false}
//                                 style={{ paddingVertical: 8 }}
//                                 keyExtractor={(item, index) => `${item}${index}`.toString()} 
//                             /> */}
//                             {/* <TouchableOpacity
//                                 style={{ marginVertical: 2, flexDirection: 'row', padding: 6, backgroundColor: Colors.blue20, borderRadius: 6 }}>
//                                 <View style={{ flex: 1 }}>
//                                     <View style={{ flexDirection: 'row', paddingBottom: 4 }}>
//                                         <Text>DD:MM:YY</Text>
//                                         <Text style={{ marginLeft: 8 }}>00:28:88</Text>
//                                     </View>
//                                     <Text style={{ color: Colors.primaryDark }}>Address: - </Text>
//                                 </View>

//                                 <View style={{ flex: 0.6, alignItems: 'flex-end' }}>
//                                     <Text>Deposit</Text>
//                                     <Text>0.023 BTC</Text>
//                                 </View>
//                             </TouchableOpacity> */}
//                         </Animatable.View>
//                     }

//                     {this.state.buyCryptoEnabled && !this.state.sellCryptoEnabled &&
//                         <Animatable.View style={{ flex: 1 }} animation={'fadeInUp'}>
//                             <Text style={{ color: Colors.tiffanyBlue, fontSize: 18, fontWeight: '500' }}>BUY CRYPTO</Text>
//                             <Text style={{ color: Colors.black30, marginBottom: 10 }}>Select Bank/Card Payment</Text>
//                             <BuyCryptoView />
//                         </Animatable.View>
//                     }
//                 </View>
//             </AppContainer>
//         )
//     }
// }

// class IconTitle extends Component {
//     render() {
//         let enabled = this.props.onPress;
//         let backgroundColor = enabled ? this.props.backgroundColor : Colors.black10;
//         return (
//             <TouchableOpacity
//                 disabled={!enabled}
//                 style={styles.imgContainer} onPress={this.props.onPress}>
//                 <View style={{ backgroundColor, borderRadius: 150, padding: 14 }}>
//                     <Image style={{ height: 22, width: 22, tintColor: Colors.white }}
//                         source={this.props.icon} resizeMode='contain' />
//                 </View>
//                 <Text style={styles.title}>{this.props.title}</Text>
//             </TouchableOpacity>
//         )
//     }
// }


// const styles = StyleSheet.create({
//     container: {
//         flex: 1,
//         marginHorizontal: 24,
//         marginTop: 24,
//     },
//     buttonContainer: {
//         flexDirection: 'row',
//         justifyContent: 'space-around',
//         alignItems: 'center',
//         marginVertical: 10,
//     },
//     imgContainer: {
//         flex: 1,
//         alignItems: 'center',
//         justifyContent: 'center',
//         // marginBottom: 10,
//         marginHorizontal: 8,
//     },
//     title: {
//         fontSize: 14,
//         color: Colors.black70,
//         marginVertical: 5
//     },

// })

// const mapStateToProps = store => ({
//     getUserTokenData: Actions.getUserToken(store),
//     getKycStatusData: Actions.getKycStatus(store),
// });

// const mapDispatchToProps = {
//     onKycStatus: Actions.kycStatus,
//     onResetUserToken: Actions.resetUserToken,
// };

// export default connect(
//     mapStateToProps,
//     mapDispatchToProps,
// )(BuyCrypto);

