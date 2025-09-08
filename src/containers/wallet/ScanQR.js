import React, { Component, setState } from 'react';
import {
    View,
    StyleSheet,
    Text,
} from 'react-native';


import NavigationService from '../../navigator/NavigationService';
import AppContainer from '../../components/common/AppContainer';
import Colors from '../../constants/Colors';;
import QRCodeScanner from 'react-native-qrcode-scanner';

class ScanQR extends Component {

    onSuccess = e => {
        this.props.route.params.onGoBack(e.data);
        NavigationService.goBack();
    };

    render() {
        return (
            <AppContainer
                enableToolbar={true}
                enableBack={true}
                // enableHeader={true}
                toolbarTitle={"Withdraw"}
            >

               <View style={styles.container}>
                    <QRCodeScanner
                            onRead={this.onSuccess}
                            // flashMode={RNCamera.Constants.FlashMode.torch}
                            cameraStyle={{ height: '95%', alignSelf: 'center', justifyContent: 'center' }}
                            topContent={
                                <Text style={styles.centerText}>
                                    Scan QR code
                                    </Text>
                            }
                        // bottomContent={
                        //     <WalletButton
                        //         title="Scan QR Code"
                        //         containerStyle={{ width: '80%', marginBottom: 32 }}
                        //     // onPress={() => { NavigationService.navigate('RecoveryPhrase') }}
                        //     // onPress={this.handleValidation}
                        //     />
                        // }
                        />
                </View>
            </AppContainer>
        )
    }
}



const styles = StyleSheet.create({

    container: {
        flex: 1,
        alignItems: 'center',
        backgroundColor: Colors.black
        // justifyContent: 'space-between',
    },

    centerText: {
        flex: 1,
        fontSize: 18,
        paddingBottom: 24,
        textAlign: 'center',
        color: Colors.black50
    },
    buttonText: {
        fontSize: 21,
        color: 'rgb(0,122,255)'
    },
    buttonTouchable: {
        padding: 16
    }


});

export default ScanQR;