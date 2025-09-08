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

import { BITCOIN_SERVICE, ETHEREUM_SERVICE, TRON_SERVICE, ENCRYPTED_SEED, CIPHER_PIN, PIN_TYPE } from '../../constants/Constants';
import BitcoinService from '../../services/refactor/BitcoinService';
import EthereumService from '../../services/refactor/EthereumService';
import TronService from '../../services/refactor/TronService';
import SqliteService from "../../services/refactor/SqliteService";
import NavigationService from '../../navigator/NavigationService';

import Styles from '../../constants/Styles';

const NUM_COLUMNS = 3;
class RecoveryPhraseVerify extends Component {

    constructor(props) {
        super(props);
        const { mnemonic, pin } = this.props.route.params;
        this.state = {
            shufflePhrase: [],
            userPhrase: [],
            totalCount: 0,
            pin,
            mnemonic,
            showLoading: false,
        };
    }

    componentDidMount() {
        this.resetPhrase();
        if(__DEV__){
            const { mnemonic } = this.state;
            let phraseArray = mnemonic.split(" ");
            phraseArray = phraseArray.map((phrase, index) => {return {phrase, index}})
            this.setState({
                userPhrase: phraseArray,
            })
        }
    }

    resetPhrase(){
        const { mnemonic } = this.state;
        let phraseArray = mnemonic.split(" ");
        phraseArray = phraseArray.map((phrase, index) => {return {phrase, index}})
        let shufflePhrase = shuffleArray([...phraseArray]);

        this.setState({ shufflePhrase, 
                userPhrase: [],
                totalCount: shufflePhrase.length })
    }

    onContinuePress = () => {
        if(!this.isValid()){
            AlertUtil.showAttention("Recovery phrase is not in order. Please select your recovery phrase in order.")
            this.resetPhrase();
            return;
        }
        this.setState({ showLoading: true }, async () => {
            const { pin, mnemonic } = this.state;
            try {
                await SqliteService.bootstrap()
                let bitcoinService = new BitcoinService(mnemonic)
                let ethereumService = new EthereumService(mnemonic);
                let tronService = new TronService(mnemonic) 

                Promise.all([
                    bitcoinService.create(0),
                    ethereumService.create(0),
                    tronService.create(0)
                ])
    
                // set service to global
                global.services = {
                    ...global.services,
                    [BITCOIN_SERVICE]: bitcoinService,
                    [ETHEREUM_SERVICE]: ethereumService,
                    [TRON_SERVICE]: tronService,
                }
    
                let {encryptedSeed, cipherPin} = await encrypting(mnemonic, pin)
                this.props.onSetSeed({
                    [ENCRYPTED_SEED]: encryptedSeed, 
                    [CIPHER_PIN]: cipherPin
                })
    
                this.props.onPinType({ type: PIN_TYPE.CREATE_WALLET })
                NavigationService.reset("DashboardTab");
            } catch(err){
                AlertUtil.showAttention(err.message);
            }
            this.setState({showLoading: false})
        })
    }

    isValid(){
        const { userPhrase } = this.state;
        for(let i = 0; i < userPhrase.length; i++){
            let phrase = userPhrase[i];
            if(phrase.index !== i) return false;
        }
        return true;
    }

    onItemPress = (item, index) => {
        let { shufflePhrase, userPhrase, totalCount } = this.state;
        shufflePhrase.splice(index, 1);
        userPhrase.push(item);
        this.setState({shufflePhrase, userPhrase}, () => {
            if(userPhrase.length === totalCount) this.onContinuePress();
        });
    }

    _renderItem = ({ item, index }) => {
        if(!item.empty){
            return (
                <Animatable.View animation={'fadeIn'} delay={index * 60} style={{ flex: 1 }}>
                    <TouchableOpacity
                        style={[styles.phraseContainer, styles.shadow, { backgroundColor: Colors.primaryLight }]}
                        onPress={() => this.onItemPress(item, index)}>
                        <Text style={styles.phrase}>{item.phrase}</Text>
                    </TouchableOpacity>
                </Animatable.View>
            )
        } else {
            return <View style={{flex:1}}/>
        }   
    }

    onUserItemPress = (item, index) => {
        let { shufflePhrase, userPhrase } = this.state;
        if(index !== userPhrase.length - 1) return;
        userPhrase.splice(index, 1);
        shufflePhrase.push(item);
        this.setState({shufflePhrase, userPhrase});
    }

    _renderUserItem = ({ item, index, }) => {
        if(!item.empty){
            return (
                <Animatable.View delay={index * 60} style={{ flex: 1 }}>
                    <TouchableOpacity style={styles.userInputContainer}
                        onPress={() => this.onUserItemPress(item, index)}>
                        <Text style={styles.phrase} key={index}>{item.phrase}</Text>
                    </TouchableOpacity>
                </Animatable.View>
            )
        } else {
            return <View style={{flex:1}}/>
        }   
    }


    render() {
        const { userPhrase, totalCount } = this.state;
        let enableContinue = userPhrase.length === totalCount;
        return (
            <AppContainer
                enableBack
                enableToolbar
                enableColorToolbar
                enableColorBackground
                enableScroll
                showLoading={this.state.showLoading}
                loadingTitle={'Please wait... it might take some time\nThank you'}
                containerStyle={{ padding: Styles.w20 }}>

                <InstructionHeader
                    title={'YOUR RECOVERY PHRASE'}
                    description={'Select your recovery phrase in order'}
                />

                <FlatList
                    style={{flexGrow: 0, marginTop: Styles.h20}}
                    data={formatData([...this.state.userPhrase], NUM_COLUMNS)}
                    renderItem={this._renderUserItem}
                    numColumns={NUM_COLUMNS}
                    showsVerticalScrollIndicator={false}
                    keyExtractor={(item, index) => `${item}${index}`.toString()}
                />

                <FlatList
                    style={{flexGrow: 0, marginTop: Styles.h30}}
                    data={formatData([...this.state.shufflePhrase], NUM_COLUMNS)}
                    renderItem={this._renderItem}
                    numColumns={NUM_COLUMNS}
                    showsVerticalScrollIndicator={false}
                    keyExtractor={(item, index) => `${item}${index}`.toString()}
                />

                <View style={{flex: 1}}/>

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

const formatData = (data, numColumns) => {
    if(data && data.length === 0) return data;
    const numberOfFullRows = Math.floor(data.length / numColumns);
  
    let numberOfElementsLastRow = data.length - (numberOfFullRows * numColumns);
    while (numberOfElementsLastRow !== numColumns && numberOfElementsLastRow !== 0) {
      data.push({ key: `blank-${numberOfElementsLastRow}`, empty: true });
      numberOfElementsLastRow++;
    }
  
    return data;
};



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
    onSetSeed: Actions.setSeed,
    onPinType: Actions.pinType,
};


export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(RecoveryPhraseVerify);