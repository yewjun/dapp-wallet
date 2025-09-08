import React, { Component } from 'react';
import { connect } from 'react-redux';
import Actions from '../../actions';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    FlatList,
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import { shuffleArray } from '../../utils/Util';

import Colors from '../../constants/Colors';
import AppContainer from '../../components/common/AppContainer';
import AppButton from '../../components/button/AppButton';
import InstructionHeader from '../common/InstructionHeader';;

import AlertUtil from '../../utils/AlertUtil';
import {encrypting} from '../../utils/Authentication';

import { BITCOIN_SERVICE, ENCRYPTED_SEED, CIPHER_PIN } from '../../constants/Constants';
import BitcoinService from '../../services/refactor/BitcoinService';
import SqliteService from "../../services/refactor/SqliteService";
import NavigationService from '../../navigator/NavigationService';

import Styles from '../../constants/Styles';

const NUM_COLUMNS = 3;
const PHRASE_LENGTH = 12;
class RecoveryPhraseVerification extends Component {

    constructor(props) {
        super(props);
        const { mnemonic, pin } = this.props.route.params;
        this.state = {
            shufflePhrase: [],
            userPhrase: [],
            disableIndex: [],
            phrase: mnemonic.split(" "),
            pin: pin,
            mnemonic: mnemonic,
            totalUserSelected: 0,
            showLoading: false,
        };
    }

    componentDidMount() {
        const { mnemonic } = this.state;
        let phrase = mnemonic.split(" ");
        let shufflePhrase = shufflePhrase = shuffleArray(phrase);;
        let userPhrase = Array(shufflePhrase.length).fill('');

        this.setState({
            shufflePhrase,
            userPhrase,
        })

        if (__DEV__) {
            this.setState({
                userPhrase: mnemonic.split(" "),
                totalUserSelected: phrase.length,
            })
        }
    }

    onItemPress = (item, index) => {
        let userPhrase = this.state.userPhrase;
        let disableIndex = this.state.disableIndex;
        userPhrase[disableIndex.length] = item;
        disableIndex.push(index);
        this.setState({ userPhrase, disableIndex, totalUserSelected: this.state.totalUserSelected + 1 },
            () => {
                if (this.state.totalUserSelected === this.state.phrase.length) this.onContinuePress()
            });
    }

    _renderItem = ({ item, index }) => {
        let disabled = this.state.disableIndex.indexOf(index) !== -1;
        // let opacity = !disabled ? 1 : 0.3;
        let opacity = 1;

        return (
            <Animatable.View animation={'fadeIn'} delay={index * 100} style={{ flex: 1 }}>
                <TouchableOpacity
                    style={[styles.phraseContainer, styles.shadow, { backgroundColor: Colors.primaryLight, opacity }]}
                    onPress={() => this.onItemPress(item, index)}
                    disabled={disabled}>
                    <Text style={[styles.phrase, { color: Colors.white}]} key={index}>{item}</Text>
                </TouchableOpacity>
            </Animatable.View>
        )
    }

    _renderUserItem = ({ item, index, }) => {
        return (
            <Animatable.View delay={index * 100} style={{ flex: 1 }}>
                <View style={styles.userInputContainer}>
                    <Text style={styles.phrase} key={index}>{item}</Text>
                </View>
            </Animatable.View>
        )
    }

    onContinuePress = async () => {
        this.setState({ showLoading: true })
        let invalid = 0;
        for (let count = 0; count < this.state.phrase.length; count++) {
            if (!(this.state.userPhrase[count] === this.state.phrase[count])) {
                invalid++;
            }
        }

        if (invalid > 0) {
            AlertUtil.showYes("Attention", "Please select your recovery phrase in order", "Ok",
                () => { this.resetPhrase() });
        } else {
            const { pin, mnemonic } = this.state;
            try {
                await SqliteService.bootstrap()
                let bitcoinService = new BitcoinService(mnemonic)
                let importBTC = await bitcoinService.create(0)

                if(importBTC){
                    // set bitcoin service to global
                    global.services = {
                        ...global.services,
                        [BITCOIN_SERVICE]: bitcoinService,
                    }
        
                    let {encryptedSeed, cipherPin} = await encrypting(mnemonic, pin)

                    this.props.onSetSeed({
                        [ENCRYPTED_SEED]: encryptedSeed, 
                        [CIPHER_PIN]: cipherPin
                    })
        
                    NavigationService.reset("DashboardTab");
                }else{
                    AlertUtil.showAttention('Please Try Again');
                }
            }catch(err){
                AlertUtil.showAttention(err.message);
            }
        }
        this.setState({ showLoading: false })
    }

    onResetPress = () => {
        AlertUtil.showYesNo("Attention",
            "Are you sure to reset your recovery phrase order?",
            "Yes", "No",
            () => this.resetPhrase());
    }

    resetPhrase() {
        this.setState({
            disableIndex: [],
            totalUserSelected: 0,
            userPhrase: Array(PHRASE_LENGTH).fill(''),
        });
    }


    render() {
        const { phrase, totalUserSelected } = this.state;
        let enableReset = totalUserSelected > 0;
        let enableContinue = totalUserSelected === phrase.length;

        return (
            <AppContainer
                enableBack
                enableToolbar
                enableColorToolbar
                enableColorBackground
                enableScroll
                showLoading={this.state.showLoading}
                containerStyle={{ padding: Styles.w20 }}>

                <InstructionHeader
                    title={'YOUR RECOVERY PHRASE'}
                    description={'Select your recovery phrase in order'}
                />

                <FlatList
                    style={{ height: Styles.h180}}
                    data={this.state.userPhrase}
                    renderItem={this._renderUserItem}
                    numColumns={NUM_COLUMNS}
                    showsVerticalScrollIndicator={false}
                    keyExtractor={(item, index) => `${item}${index}`.toString()}
                />

                <FlatList
                    style={{ height: Styles.h180}}
                    data={this.state.shufflePhrase}
                    renderItem={this._renderItem}
                    numColumns={NUM_COLUMNS}
                    showsVerticalScrollIndicator={false}
                    keyExtractor={(item, index) => `${item}${index}`.toString()}
                />

                <Animatable.View animation={'fadeInUp'}>
                    <AppButton
                        title={'Reset'}
                        disabled={!enableReset}
                        containerStyle={{ opacity: enableReset ? 1 : 0.3, marginTop: Styles.h16 }}
                        onPress={this.onResetPress}
                    />
                </Animatable.View>

                <Animatable.View animation={'fadeInUp'} delay={100}>
                    <AppButton
                        title={'Continue'}
                        disabled={!enableContinue}
                        containerStyle={{ opacity: enableContinue ? 1 : 0.3, marginTop: Styles.h16 }}
                        onPress={this.onContinuePress}
                    />
                </Animatable.View>
            </AppContainer>
        )
    }
}



const styles = StyleSheet.create({
    shadow: {
        shadowColor: Colors.black,
        shadowOffset: { width: 1, height: 1 },
        shadowRadius: 6,
        shadowOpacity: 0.4,
        elevation: 3,
    },
    phraseContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: 20,
        margin: Styles.w8,
        height: Styles.h36,
    },
    phrase: {
        color: Colors.white,
        fontSize: Styles.fs16,
    },
    userInputContainer: {
        flex: 1,
        alignItems: 'center',
        borderBottomColor: Colors.white40,
        borderBottomWidth: Styles.w2,
        margin: Styles.w8,
        paddingVertical: Styles.h8,
    },
})

const mapStateToProps = store => ({
});

const mapDispatchToProps = {
    onSetSeed: Actions.setSeed
};


export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(RecoveryPhraseVerification);