import React, { Component } from 'react';
import { connect } from 'react-redux';
import Actions from '../../actions';
import {
    View,
    Text,
    TextInput,
    StyleSheet,
} from 'react-native';
import AppContainer from '../../components/common/AppContainer';
import AppButton from '../../components/button/AppButton';
import Colors from '../../constants/Colors';
import { BITCOIN_SERVICE, ETHEREUM_SERVICE, SMARTBIT_SERVICE } from '../../constants/Constants';
import BitcoinService from '../../services/BitcoinService';
import EthereumService from '../../services/EthreumService';
import NavigationService from '../../navigator/NavigationService';
import AlertUtil from '../../utils/AlertUtil';
import { storeSeed } from '../../utils/Authentication';
import { connectWallet } from '../../utils/GenerateWallet';

let PHRASE_LENGTH = 12;
class ImportWallet extends Component {
    constructor(props) {
        super(props);
        const { pin } = this.props.route.params;
        this.state = {
            sqliteService: null,
            wssClient: null,
            bitcoinService: null,

            mnemonic: "",
            total: 0,
            pin: pin,
            showLoading: false,
        };
    }

    componentDidMount() {
        if (__DEV__) {
            PHRASE_LENGTH = 24;
            this.setState({
                // mnemonic: 'push evil board brand ecology novel icon require fan leg motion core',
                mnemonic: 'reveal man culture nominee tag abuse keen behave refuse warfare crisp thunder valve knock unique try fold energy torch news thought access hawk table',
            }, () => {
                this.calculateTotalMnemonic();
            })
        }
    }

    onContinuePress = async () => {
        // let pharse = "reveal man culture nominee tag abuse keen behave refuse warfare crisp thunder valve knock unique try fold energy torch news thought access hawk table";
        // let ethereumService = new EthereumService(pharse, true);
        // await ethereumService.init();
        // // await ethereumService.init(["0x7E0480Ca9fD50EB7A3855Cf53c347A1b4d6A2FF5"]);
        // let imported = await ethereumService.importToken("0x7E0480Ca9fD50EB7A3855Cf53c347A1b4d6A2FF5", 1);
        // console.log(imported);
        // // await ethereumService.recover(1);
        // return;
        //TODO save mnemonic into sql
        this.setState({showLoading: true})
        const { total, mnemonic, pin} = this.state;
        if(total < PHRASE_LENGTH || total > PHRASE_LENGTH) return;

        let bitcoinService = new BitcoinService(mnemonic, true);
        let ethereumService = new EthereumService(mnemonic, true);
        let smartBitService = global.services[SMARTBIT_SERVICE];
        
        let connected = await connectWallet(false, bitcoinService, smartBitService, ethereumService);
        if(connected) {
            try{
                await storeSeed(mnemonic, pin)
                // set bitcoin service to global
                global.services = {
                    ...global.services, 
                    [BITCOIN_SERVICE]: bitcoinService, 
                    [ETHEREUM_SERVICE]: ethereumService
                }
                NavigationService.reset("DashboardTab");
            }catch(err){
                AlertUtil.showAttention(err.message);
            }
        };
        
        this.setState({showLoading: false})
    }

    calculateTotalMnemonic() {
        const { mnemonic } = this.state;
        let total = mnemonic.trim().split(' ');
        this.setState({ total: total.length })
    }

    render() {
        const { total } = this.state;
        return (
            <AppContainer
                enableColorBackground={true}
                enableBack={true}
                enableToolbar={true}
                enableColorToolbar={true}
                toolbarTitle={'Your Recovery Phase'}
                showLoading={this.state.showLoading}
                containerStyle={{ padding: 30 }}>
                <View style={{ alignItems: 'center', flex: 1 }}>
                    <Text style={styles.description}>Import your phrase by entering the phrases according to it's sequence</Text>
                </View>

                <View style={[styles.shadow, { padding: 8, backgroundColor: Colors.white, minHeight: 40, borderRadius: 20, }]}>
                    <TextInput
                        multiline={true}
                        value={this.state.mnemonic}
                        style={styles.inputContainer} placeholder="Type your phrase"
                        onChangeText={(mnemonic) => { this.setState({ mnemonic }, () => this.calculateTotalMnemonic()) }} />
                </View>
                <Text style={{ textAlign: 'right', color: total > PHRASE_LENGTH ? Colors.red : Colors.white, marginTop: 4, marginRight: 12 }}>{total}/{PHRASE_LENGTH}</Text>

                <View style={{ flex: 1 }} />

                <View style={{ flex: 1, justifyContent: 'flex-end' }}>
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
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: Colors.title,
    },
    description: {
        color: Colors.white,
        textAlign: 'center',
        marginTop: 4
    },
    inputContainer: {
        textAlign: 'center'
    },
    shadow: {
        shadowColor: Colors.black,
        shadowOffset: { width: 1, height: 1 },
        shadowRadius: 6,
        shadowOpacity: 0.4,
        elevation: 18,
    },
})

const mapStateToProps = store => ({
});

const mapDispatchToProps = {
};


export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(ImportWallet);