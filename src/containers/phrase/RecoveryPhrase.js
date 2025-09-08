import React, { Component } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    SafeAreaView,
    StyleSheet,
    FlatList,
    Image
} from 'react-native';
import * as Animatable from 'react-native-animatable';
import Grid from 'react-native-grid-component';

import Colors from '../../constants/Colors';
import AppButton from '../../components/button/AppButton'
import InstructionHeader from '../common/InstructionHeader';;
import AppContainer from '../../components/common/AppContainer';

import '../../../global';
import bip39 from 'react-native-bip39';
import Styles from '../../constants/Styles';

const NUM_COLUMNS = 3;

class RecoveryPhrase extends Component {

    constructor(props) {
        super(props);
        const pin = this.props.route.params.pin;
        this.state = {
            phrase: [],
            pin,

            mnemonic: '',
        };
    }

    generateMnemonic = async () => {
        try {
            return await bip39.generateMnemonic();
        } catch (e) {
            return false;
        }
    };

    generateMnemonicButtonOnPressed = () => {
        this.generateMnemonic().then((phrase) => {
            this.setState({ phrase });
        });
    };

    componentDidMount() {
        this.generateMnemonic().then((mnemonic) => {
            this.setState({ phrase: mnemonic.split(" "), mnemonic },
                () => { console.log("Mnemonic: ", mnemonic) });
        });
    }

    _renderItem = (item, index) => {
        return (
            <Animatable.View animation={'fadeIn'} delay={index * 100} style={{ flex: 1 }}>
                <TouchableOpacity style={styles.phraseContainer}>
                    <Text style={styles.phrase} key={index}>{item}</Text>
                </TouchableOpacity>
            </Animatable.View>
        )
    }

    render() {
        const { phrase, pin, mnemonic } = this.state;
        return (
            <AppContainer
                enableToolbar
                enableBack
                enableColorBackground
                enableColorToolbar
                // toolbarTitle={'Your recovery phrase'}
                containerStyle={{ padding: Styles.w20 }}>

                <InstructionHeader
                    title={'YOUR RECOVERY PHRASE'}
                    description={'Write down or copy these words in\nthe right order and save them somewhere safe.'}
                />

                <Grid
                    style={{ marginTop: Styles.h16}}
                    data={phrase}
                    renderItem={this._renderItem}
                    numColumns={NUM_COLUMNS}
                    showsVerticalScrollIndicator={false}
                    keyExtractor={(item, index) => `${item}${index}`.toString()} />

                <Animatable.View style={styles.footerContainer} animation={'zoomIn'}>
                    <Image source={require('../../assets/alert.png')} style={styles.icon} resizeMode={'contain'}/>
                    <Text style={styles.alert}>Never share recovery phrase with anyone, store it securely!</Text>
                </Animatable.View>

                <Animatable.View animation={'fadeInUp'}>
                    <AppButton
                        title='Continue'
                        containerStyle={{ marginTop: Styles.h30 }}
                        onPress={() => { this.props.navigation.navigate("RecoveryPhraseVerify", { pin, mnemonic }) }}
                    />
                </Animatable.View>
            </AppContainer>

        )
    }
}



const styles = StyleSheet.create({
    phraseContainer: {
        flex: 1,
        borderRadius: 10,
        alignItems: 'center',
        backgroundColor: Colors.white20,
        paddingVertical: Styles.w6,
        margin: Styles.w8,
    },
    phrase: {
        color: Colors.white,
        textAlign: 'center',
        fontSize: Styles.fs16,
    },
    footerContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    alert: {
        textAlign: 'center',
        margin: Styles.w10,
        color: Colors.yellow,
        fontSize: Styles.fs14,
    },
    icon:{
        height: Styles.w44, 
        width: Styles.w44,
    }
})
//lecture push attract ticker control arch roast dream faint woman radio beach
export default RecoveryPhrase;