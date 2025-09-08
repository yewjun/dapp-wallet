import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    TextInput
} from 'react-native';

import Colors from '../../constants/Colors';
import WalletButton from '../../components/button/WalletButton';
import Carousel from 'react-native-snap-carousel';
import { CREDIT_CARD } from '../../data/CreditCard.js';
import ModalSelector from 'react-native-modal-selector';
import { COIN_RECEIVE } from '../../data/CoinReceive.js';
import { FlatList } from 'react-native-gesture-handler';


const walletBitcoin = require('../../assets/wallet/walletBitcoin.png');
const buyCrypto = require('../../assets/buyCrypto/buyCrypto.png')
const buyCrypto20 = require('../../assets/buyCrypto/buyCrypto20.png')
const exchangeCrypto = require('../../assets/buyCrypto/exchangeCrypto.png')
const exchangeCrypto20 = require('../../assets/buyCrypto/exchangeCrypto20.png')
const VISA = require('../../assets/buyCrypto/visa.png')
const CARD = require('../../assets/buyCrypto/card.png')
const NEXT_BUTTON = require('../../assets/button/nextButton.png');
const PREVIOUS_BUTTON = require('../../assets/button/previousButton.png');
const DROP_DOWN = require('../../assets/button/dropDown.png');
const POUND = require('../../assets/buyCrypto/pound.png');
const BTC = require('../../assets/buyCrypto/BTC.png');


class BuyCryptoView extends React.Component {

    constructor(props) {
        super(props);
        this.state = {
            activeIndex: 0,
            lengthOfData: (Object.keys(CREDIT_CARD).length - 1),
            selectedValue: '',
        }
    }


    // componentDidMount() {

    //     this.setState({
    //         lengthOfData: (Object.keys(CREDIT_CARD).length - 1)
    //     })

    // }

    // next = () => {
    //     this.setState({
    //         activeIndex: this.state.activeIndex + 1,
    //     })
    // }


    // previous = () => {
    //     this.setState({
    //         activeIndex: this.state.activeIndex - 1,
    //     })
    // }

    _renderHeader() {
        return (
            <View>
                <View style={{ flex: 1, justifyContent: "space-between" }}>

                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <TouchableOpacity
                            onPress={() => { this.carousel._snapToItem(this.state.activeIndex - 1) }}
                        >
                            <View style={{ width: 36 }}>
                                <Image source={this.state.activeIndex === 0 ? null : PREVIOUS_BUTTON} />
                            </View>

                        </TouchableOpacity>

                        <Carousel
                            ref={ref => this.carousel = ref}
                            data={CREDIT_CARD}
                            renderItem={this._renderItem}
                            sliderWidth={300}
                            itemWidth={300}
                            onSnapToItem={(index) => this.setState({ activeIndex: index })}
                        />
                        <TouchableOpacity
                            onPress={() => { this.carousel._snapToItem(this.state.activeIndex + 1) }}
                        >
                            {/* <Text>{this.state.activeIndex}</Text> */}
                            <View style={{ width: 36 }}>
                                <Image source={this.state.activeIndex === this.state.lengthOfData ? null : NEXT_BUTTON} />
                            </View>
                        </TouchableOpacity>

                    </View>


                    <View style={styles.paymentContainer}>
                        <Text style={styles.text}>Select fiat payment</Text>

                        <ModalSelector
                            data={COIN_RECEIVE}
                            initValue="Change Network"
                            // supportedOrientations={['landscape']}
                            accessible={true}
                            scrollViewAccessibilityLabel={'Scrollable options'}
                            cancelButtonAccessibilityLabel={'Cancel Button'}
                            onChange={(option) => { this.setState({ selectedValue: option.amount }) }}
                            optionStyle={{ color: Colors.black, fontSize: 20 }}>

                            <View style={styles.sectionStyle}>
                                <Image
                                    source={POUND}
                                    style={styles.imageStyle}
                                />
                                <TextInput
                                    style={{ flex: 1 }}
                                    placeholder="GBP  Pound Sterling amount"
                                    value={this.state.selectedValue}
                                />
                                <Image
                                    source={DROP_DOWN}
                                    style={styles.imageStyle}
                                />
                            </View>
                        </ModalSelector>

                        <Text style={styles.text}>Coin receive</Text>

                        <ModalSelector
                            data={COIN_RECEIVE}
                            initValue="Change Network"
                            // supportedOrientations={['landscape']}
                            accessible={true}
                            scrollViewAccessibilityLabel={'Scrollable options'}
                            cancelButtonAccessibilityLabel={'Cancel Button'}
                            onChange={(option) => { this.setState({ selectedValue: option.amount }) }}
                            optionStyle={{ color: Colors.black, fontSize: 20 }}>

                            <View style={styles.sectionStyle}>
                                <Image
                                    source={BTC}
                                    style={styles.imageStyle}
                                />
                                <TextInput
                                    style={{ flex: 1 }}
                                    placeholder="BTC  Bitcoin amount"
                                    value={this.state.selectedValue}
                                />
                                <Image
                                    source={DROP_DOWN}
                                    style={styles.imageStyle}
                                />
                            </View>
                        </ModalSelector>
                    </View>

                    <WalletButton
                        title="Confirm Purchase"
                        style={{}}
                    // onPress={() => { NavigationService.navigate('RecoveryPhrase') }}
                    // onPress={this.handleValidation}
                    />
                </View>
            </View >
        )
    }

    _renderItem = ({ item, index }) => {

        // alert(this.state.activeIndex);
        return (
            <View style={styles.creditCardContainer}>
                <Image source={CARD} style={styles.card} />
                <View style={styles.creditCardDescription}>
                    <View style={styles.creditCard}>
                        <Text style={[styles.cardText, { textAlign: 'left', fontSize: 20 }]}>Credit Card</Text>
                    </View>
                    <View>
                        <Text style={styles.cardText} key={index}>{item.card_number}</Text>
                    </View>
                    <View style={styles.visa}>
                        <Text style={styles.cardText} key={index}>{item.name}</Text>
                        <Image source={VISA} />
                    </View>
                </View>
            </View>

        )
    }

    render() {
        //alert(this.state.activeIndex);
        return (
            <FlatList
                ListHeaderComponent={this._renderHeader()}
            />
        )
    }
}



const styles = StyleSheet.create({

    cardContainer: {
        margin: 20

    },

    creditCardContainer: {
        marginLeft: 'auto',
        marginRight: 'auto'
    },

    card: {
        position: 'relative'
    },

    creditCardDescription: {
        position: 'absolute',
        margin: 10
    },

    creditCard: {
        borderBottomColor: Colors.white,
        borderBottomWidth: 1,
        width: 180,
    },

    cardText: {
        color: Colors.white,
        paddingVertical: 6
    },

    visa: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10
    },

    text: {
        fontSize: 18

    },

    paymentContainer: {
        paddingHorizontal: 30,
        paddingTop: 30,
    },

    sectionStyle: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderWidth: 0.6,
        borderColor: '#000',
        height: 40,
        borderRadius: 6,
        marginVertical: 10,
        marginBottom: 24,
    },

    imageStyle: {
        padding: 10,
        margin: 10,
        resizeMode: 'stretch',
        alignItems: 'center',
    },


})

export default BuyCryptoView;