import React from 'react';
import {
    View,
    Text,
    Image,
    TextInput,
    Dimensions,
    CheckBox,
    TouchableOpacity,
    Modal
} from 'react-native';

const ScreenWidth = Dimensions.get("window").width;

const GoogleAuthenticatorImage = require('../../assets/security/GoogleAuthenticator.png.png');

class GoogleAuthenticator extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            modalVisible: false,
        }
    }

    render() {
        return (
            <View style={styles.container}>
                <View style={styles.formBody}>
                    <Image source={GoogleAuthenticatorImage} />
                    <Text style={styles.title}>Google Authenticator</Text>
                    <View style={styles.lineDesign}>
                        <View style={styles.lineBody} />
                        <View style={styles.dot} />
                        <View style={styles.lineBody} />
                    </View>
                    <View style={styles.inputBorder}>
                        <TextInput placeholder="Insert Google Authenticator Code" style={styles.inputBody} />
                    </View>
                </View>
                <View style={styles.formBody}>``
                    <View style={styles.tncText}>
                        <Text>
                        Use your Google Authenticator app to scan this QR code and enter the one time password below
                        </Text>
                    </View>
                    <TouchableOpacity style={styles.logInBtn} onPress={() => this.setState({ modalVisible: true })}>
                        <Text style={styles.text}>Log In</Text>
                    </TouchableOpacity>
                </View>


                {this.renderModal()}
            </View>
        )
    }
}

const styles = {
    container: {
        flex: 1,
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    formBody: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        color: '#7C5CE3',
        fontSize: 30,
    },
    inputBody: {
        height: 40,
        width: ScreenWidth - 60,
        backgroundColor: 'white',
        borderRadius: 20,
        margin: 5,
        textAlign: 'center',
        elevation: 5,
    },
    logInBtn: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#7C5CE3',
        width: ScreenWidth - 60,
        height: 40,
        borderRadius: 20,
        marginTop: 4,
    },
    text: {
        color: 'white',
        textAlign: 'center',
        marginHorizontal: 3,
    },
    noticeText: {
        color: '#6F6F6F',
        fontWeight: 'bold',
    },
    tncText: {
        flexDirection: 'row',
        marginVertical: 10,
    },
    lineBody: {
        backgroundColor: '#7C5CE3',
        width: ScreenWidth - 250,
        height: 1,
    },
    dot: {
        borderWidth: 1,
        borderRadius: 10,
        borderColor: '#7C5CE3',
        backgroundColor: '#7C5CE3',
        width: 10,
        height: 10,
        marginHorizontal: 15,
        marginVertical: -4
    },
    lineDesign: {
        flexDirection: 'row',
        marginVertical: 25
    },
    textButton: {
        color: '#1BA1A3',
        fontWeight: 'bold'
    },
    modal: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'rgba(0.5, 0.5, 0.5, 0.5);',
    },
    modalView: {
        backgroundColor: 'white',
        elevation: 5,
        borderRadius: 10,
        padding: 20,
    },
    modalContent: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    closeButtonBody: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        marginBottom: 5,
    },
    closeButton: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#707070',
    },
    modalContentTitle: {
        textAlign: 'center',
        marginVertical: 20,
    }
}

export default GoogleAuthenticator;
