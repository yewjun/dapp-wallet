import React from 'react';
import { connect } from 'react-redux';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
} from 'react-native';
import CheckBox from '@react-native-community/checkbox';
import * as ImagePicker from 'react-native-image-picker';

import Actions from 'actions';
import AppButton from '../../components/button/AppButton'
import AppContainer from '../../components/common/AppContainer';
import CardBackground from '../../components/common/CardBackground';
import NavigationService from '../../navigator/NavigationService';
import Colors from '../../constants/Colors';
import AlertUtil from '../../utils/AlertUtil';
import PhotoOption, { Options } from '../../components/picker/PhotoOption';
import Styles from '../../constants/Styles';

class kycSubmit extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            fullName: '',
            icPassport: '',
            phone: '',
            frontPhoto: '',
            backPhoto: '',
            selfiePhoto: '',

            index: 0,
            showPhotoOption: false,
            showLoading: false,
        };
    }

    componentDidMount() {
        if (__DEV__) {
            this.setState({
                email: 'keewei@techtics.io',
                password: 'Abcd`123'
            })
        }
    }

    componentDidUpdate(prevProps) {
        const { getKycSubmitData } = this.props;

        if (prevProps.getKycSubmitData.isLoading && !getKycSubmitData.isLoading) {
            const { data } = getKycSubmitData;
            if (data) {
                NavigationService.goBack();
            }
            this.setState({ showLoading: false })
        }
    }

    imagePickerResponse = (response) => {
        this.setState({ showPhotoOption: false });
        if (response.didCancel) {
            console.log('User cancelled image picker');
        } else if (response.error) {
            console.log('ImagePicker Error: ', response.error);
        } else if (response.customButton) {
            console.log('User tapped custom button: ', response.customButton);
        } else {
            console.log('Image Picker response ', response);
            const file = {
                uri: response.uri,
                name: response.fileName,
                type: 'image/jpeg',
            };

            this.uploadImgFile(file, this.state.index);
        }
    }

    uploadImgFile = (file, index) => {

        if (index === 0) {
            this.setState({
                frontPhoto: file.uri,
            });
        } else if (index === 1) {
            this.setState({
                backPhoto: file.uri,
            });
        } else if (index === 2) {
            this.setState({
                selfiePhoto: file.uri,
            });
        }
    }

    uploadImage(index) {
        console.log("upload img idx: ", index);
        this.setState({ showPhotoOption: true, index })
    }

    // _renderImage(imageUri, placeholder, index, title) {
    //     let backgroundColor = imageUri ? colors.white30 : null;
    //     return (
    //         <View style={{ marginTop: 16 }}>
    //             <Text style={inputStyles.title}>{title}</Text>
    //             <TouchableOpacity
    //                 onPress={() => { this.uploadImage(index) }}
    //                 style={{
    //                     height: 160, justifyContent: 'center', alignItems: 'center', width: '100%',
    //                     backgroundColor, borderRadius: 9
    //                 }}>
    //                 <Image style={styles.image}
    //                     resizeMode={'contain'}
    //                     source={imageUri != '' ? { uri: imageUri } : placeholder}
    //                 />
    //             </TouchableOpacity>
    //         </View>
    //     )
    // }

    onOptionSelect = (option) => {
        let options = {
            includeBase64: false,
            maxWidth: 800,
            maxHeight: 800,
            mediaType: 'photo',
            quality: 0.7
        }
        if (option === Options.CAMERA) {
            ImagePicker.launchCamera(options, this.imagePickerResponse)
        } else {
            ImagePicker.launchImageLibrary(options, this.imagePickerResponse)
        }
    }


    onContinuePress() {
        if (this.isValid()) {
            this.setState({ showLoading: true })
            const { fullName, icPassport, phone, frontPhoto, backPhoto, selfiePhoto } = this.state;
            let data = {
                fullName,
                icPassport,
                phone,
                frontPhoto,
                backPhoto,
                selfiePhoto
            }
            this.props.onKycSubmit(data)
        } else {
            AlertUtil.showAttention("Please fill in all required fields.")
        }
    }

    isValid() {
        const { fullName, icPassport, phone, frontPhoto, backPhoto, selfiePhoto } = this.state;
        let isValid = true;
        if (!fullName) {
            isValid = false;
        }
        if (!icPassport) {
            isValid = false;
        }
        if (!phone) {
            isValid = false;
        }
        if (!frontPhoto) {
            isValid = false;
        }
        if (!backPhoto) {
            isValid = false;
        }
        if (!selfiePhoto) {
            isValid = false;
        }
        return isValid;
    }

    render() {
        const { country, countryCode, isCountryOpen, index, toggleCheckBoxAge } = this.state;
        return (

            <AppContainer
                enableToolbar
                toolbarTitle="Kyc submission"
                showLoading={this.state.showLoading}>

                <CardBackground animationType={'fadeInUpBig'}>
                    <Text style={[styles.subtitle, { paddingBottom: 24 }]}>Please fill in all required fields.</Text>

                    <Text style={styles.inputTitle}>Full legal name</Text>
                    <TextInput
                        placeholder="Full name"
                        style={styles.input}
                        value={this.state.fullName}
                        onChangeText={(fullName) => {
                            this.setState({ fullName })
                        }}
                    />

                    <Text style={styles.inputTitle}>IC or passport number</Text>
                    <TextInput
                        placeholder="IC / Passport number"
                        style={styles.input}
                        value={this.state.icPassport}
                        onChangeText={(icPassport) => {
                            this.setState({ icPassport })
                        }}
                    />

                    <Text style={styles.inputTitle}>Phone number</Text>
                    <TextInput
                        placeholder="Phone number"
                        style={styles.input}
                        value={this.state.phone}
                        onChangeText={(phone) => {
                            this.setState({ phone })
                        }}
                    />
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: Styles.w8 }}>
                        <Text style={{ fontSize: Styles.fs14 }}>Front ID photo: {this.state.frontPhoto && <Text style={{ fontSize: Styles.fs12, color: Colors.black50 }}>Uploaded!</Text>}</Text>
                        <AppButton
                            title="Upload"
                            containerStyle={{ backgroundColor: Colors.primary, margin: 0, padding: Styles.w4, height: Styles.h30 }}
                            onPress={() => { this.uploadImage(0) }}
                        />
                    </View>

                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 8 }}>
                        <Text style={{ fontSize: Styles.fs14 }}>Back ID photo: {this.state.backPhoto && <Text style={{ fontSize: Styles.fs12, color: Colors.black50 }}>Uploaded!</Text>}</Text>
                        <AppButton
                            title="Upload"
                            containerStyle={{ backgroundColor: Colors.primary, margin: 0, padding: Styles.w4, height: Styles.h30 }}
                            onPress={() => { this.uploadImage(1) }}
                        />
                    </View>

                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: Styles.w8 }}>
                        <Text style={{ fontSize: Styles.fs14 }}>Selfie photo: {this.state.selfiePhoto && <Text style={{ fontSize: Styles.fs12, color: Colors.black50 }}>Uploaded!</Text>}</Text>
                        <AppButton
                            title="Upload"
                            containerStyle={{ backgroundColor: Colors.primary, margin: 0, padding: Styles.w4, height: Styles.h30 }}
                            onPress={() => { this.uploadImage(2) }}
                        />
                    </View>

                    <View style={{ flex: 1 }} />

                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', padding: Styles.w12 }}>
                        <CheckBox
                            disabled={true}
                            value={toggleCheckBoxAge}
                        />
                        <View style={{ paddingHorizontal: Styles.w12 }}>
                            <Text style={{ textAlign: 'center' }}>I accept BOCT's Terms of Service and </Text>
                            <Text style={{ textAlign: 'center' }}>Privacy Policy.</Text>
                        </View>
                    </View>

                    <AppButton
                        title="Continue"
                        containerStyle={{ backgroundColor: Colors.primary }}
                        onPress={() => { this.onContinuePress() }}
                    />
                    <TouchableOpacity
                        onPress={() => NavigationService.navigate('ForgotPassword')}
                        style={{ height: Styles.h36, justifyContent: 'center' }}>
                        <Text style={{ textAlign: "center", textDecorationLine: "underline", color: Colors.primary, marginVertical: 4 }}>Forgot password</Text>
                    </TouchableOpacity>

                    <PhotoOption
                        show={this.state.showPhotoOption}
                        onClosePress={() => { this.setState({ showPhotoOption: false }) }}
                        onOptionSelect={this.onOptionSelect}
                    />
                </CardBackground>
                <View />

            </AppContainer>
        )
    }
}

const styles = StyleSheet.create({
    subtitle: {
        textAlign: 'center',
        padding: Styles.w4,
        color: Colors.black60
    },
    container: {
        flex: 1,
        position: 'relative',
        backgroundColor: 'white',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        shadowColor: 'rgb(150, 150, 150)',
        shadowOffset: { width: 1, height: 1 },
        shadowOpacity: 1,
        shadowRadius: 2,
        elevation: 8,
        padding: Styles.w24
    },
    inputTitle: {
        paddingTop: Styles.h8,
        fontSize: Styles.fs16,
    },
    input: {
        borderRadius: 6,
        borderWidth: 1,
        borderColor: Colors.black20,
        // flex: 1,
        fontSize: Styles.fs16,
        padding: Styles.w8,
        marginVertical: Styles.w8
    }
})


const mapStateToProps = store => ({
    getKycSubmitData: Actions.getKycSubmit(store),
});

const mapDispatchToProps = {
    onKycSubmit: Actions.kycSubmit,
};


export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(kycSubmit);

