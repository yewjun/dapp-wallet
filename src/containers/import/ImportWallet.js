import React, { Component } from 'react';
import { connect } from 'react-redux';
import Actions from '../../actions';
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    FlatList,
} from 'react-native';

import AppContainer from '../../components/common/AppContainer';
import AppButton from '../../components/button/AppButton';
import PhraseItemView from './PhraseItemView';
import InstructionHeader from '../common/InstructionHeader';
import Colors from '../../constants/Colors';
import { BITCOIN_SERVICE, ETHEREUM_SERVICE, TRON_SERVICE, ENCRYPTED_SEED, CIPHER_PIN, PIN_TYPE } from '../../constants/Constants';
import BitcoinService from '../../services/refactor/BitcoinService';
import EthereumService from '../../services/refactor/EthereumService';
import TronService from '../../services/refactor/TronService';
import SqliteService from "../../services/refactor/SqliteService";
import NavigationService from '../../navigator/NavigationService';
import AlertUtil from '../../utils/AlertUtil';
import {encrypting} from '../../utils/Authentication';

import Styles from '../../constants/Styles';

let PHRASE_LENGTH = 12;
const NUM_COLUMNS = 3;
class ImportWallet extends Component {
    constructor(props) {
        super(props);
        const { pin } = this.props.route.params;
        this.state = {
            sqliteService: null,
            wssClient: null,
            bitcoinService: null,

            input: Array(PHRASE_LENGTH).fill(''),
            mnemonic: "",
            phrases: new Array(PHRASE_LENGTH).fill(''),
            total: 0,
            pin: pin,
            showLoading: false,
        };
    }

    componentDidMount() {
        if (__DEV__) {
            // PHRASE_LENGTH = 12;
            PHRASE_LENGTH = 24;
            let TEST_MNEMONIC = 'awake point find fog attend sibling elevator dove minimum view rifle mule balance cereal theme decline fix owner soldier clever scatter virus athlete blossom';
            // let TEST_MNEMONIC = 'reveal man culture nominee tag abuse keen behave refuse warfare crisp thunder valve knock unique try fold energy torch news thought access hawk table';
            // let TEST_MNEMONIC = 'dismiss check wheel predict truck axis length december trip deputy style member';
            console.log("MY MNEMONIC: ", TEST_MNEMONIC)
            this.setState({
                phrases: TEST_MNEMONIC.split(' '),
                input: TEST_MNEMONIC.split(' '),
                mnemonic: TEST_MNEMONIC,
            }, () => {
                this.calculateTotalMnemonic();
            })
        }
    }

    onContinuePress = async () => {
        this.setState({ showLoading: true })
        const { total, mnemonic, pin } = this.state;
        if (total < PHRASE_LENGTH || total > PHRASE_LENGTH) return;

        try {
            await SqliteService.bootstrap()
            let bitcoinService = new BitcoinService(mnemonic) 
            let ethereumService = new EthereumService(mnemonic);
            let tronService = new TronService(mnemonic) 

            Promise.all([
                bitcoinService.import(),
                ethereumService.import(),
                tronService.import()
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
            
            this.props.onPinType({ type: PIN_TYPE.IMPORT_WALLET });
            NavigationService.reset("DashboardTab");
        } catch (err) {
            AlertUtil.showAttention(err.message);
        }

        this.setState({ showLoading: false })
    }

    joinInputPhrases() {
        const { input } = this.state;
        let inputStr = input.map(str => str.trim()).join(' ');
        this.setState({ mnemonic: inputStr }, () => {
            console.log("mnemonic: ", this.state.mnemonic)
        });
    }

    calculateTotalMnemonic() {
        const { mnemonic, input } = this.state;
        let total = input.map(str => str.trim());
        this.setState({ total: total.filter(Boolean).length }, () => {
            this.joinInputPhrases();
        })
    }

    _handleChange = (index) => (text) => {
        let currInput = [...this.state.input];
        currInput[index] = text;
        this.setState({ input: currInput}, () => {
            this.calculateTotalMnemonic();
        })
    }

    _renderItem = ({ item, index }) => {
        return (
            <PhraseItemView
                item={item}
                index={index}
                input={this.state.input}
                handleChange={this._handleChange(index)}
            />
        )
    }

    onLongPress = () => {
        PHRASE_LENGTH = 24;
        let TEST_MNEMONIC = 'reveal man culture nominee tag abuse keen behave refuse warfare crisp thunder valve knock unique try fold energy torch news thought access hawk table';
        this.setState({
            phrases: TEST_MNEMONIC.split(' '),
            input: TEST_MNEMONIC.split(' '),
            mnemonic: TEST_MNEMONIC,
        }, () => {
            this.calculateTotalMnemonic();
        })
    }

    render() {
        const { total } = this.state;
        return (
            <AppContainer
                enableColorBackground
                enableBack
                enableToolbar
                enableColorToolbar
                enableScroll
                showLoading={this.state.showLoading}
                loadingTitle={'Please wait... it might take some time\nThank you'}
                containerStyle={{ padding: Styles.w20 }}>

                <InstructionHeader
                    animation={false}
                    title={'YOUR RECOVERY PHRASE'}
                    description={`Import your phrase by entering the phrases according to it's sequence`}
                />

                <FlatList
                    style={{ marginTop: Styles.h20 }}
                    data={this.state.phrases}
                    renderItem={this._renderItem}
                    numColumns={NUM_COLUMNS}
                    showsVerticalScrollIndicator={false}
                    keyExtractor={(item, index) => `${item}${index}`.toString()}
                />

                <Text 
                    // onLongPress={this.onLongPress}
                    style={[styles.count, {color: total < PHRASE_LENGTH ? Colors.red : Colors.white}]}>{total}/{PHRASE_LENGTH}</Text>

                <View style={styles.bottomContainer}>
                    <AppButton
                        disabled={total != PHRASE_LENGTH}
                        containerStyle={{ opacity: total == PHRASE_LENGTH ? 1 : 0.4 }}
                        title='Continue' onPress={this.onContinuePress}
                    />
                </View>
            </AppContainer>
        )
    }

}

const styles = StyleSheet.create({
    count:{
        textAlign: 'right', 
        marginTop: Styles.h4, 
        marginRight: Styles.w12,
        fontSize: Styles.fs14,
    },
    bottomContainer:{
        flex: 1, 
        justifyContent: 'flex-end', 
        marginTop: Styles.h40,
    }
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
)(ImportWallet);