import React from 'react';
import { connect } from 'react-redux';
import {
    View,
    Text,
    Image,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ScrollView,
    Alert,
} from 'react-native';
import { responsiveWidth } from "react-native-responsive-dimensions";
import * as Animatable from 'react-native-animatable';
import * as ImagePicker from 'react-native-image-picker';

import Actions from 'actions';
import AppButton from '../../components/button/AppButton'
import AppContainer from '../../components/common/AppContainer';
import CardBackground from '../../components/common/CardBackground';
import FormInput from '../../components/input/FormInput';
import NavigationService from '../../navigator/NavigationService';
import Colors from '../../constants/Colors';
import AlertUtil from '../../utils/AlertUtil';
import PhotoOption, { Options } from '../../components/picker/PhotoOption';
import Styles from '../../constants/Styles';

class FiatKyc extends React.Component {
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
            kycStatus: '',
            showName: true,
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
        const { data } = this.props.getKycStatusData;
        if (data && data.kyc_status) {
            this.setState({ kycStatus: data.kyc_status }, () => {
                if (this.state.kycStatus === "not_submit") this.setState({ showName: false })
            })
        }
    }

    componentDidUpdate(prevProps) {
        const { getKycSubmitData } = this.props;

        if (prevProps.getKycSubmitData.isLoading && !getKycSubmitData.isLoading) {
            const { data } = getKycSubmitData;
            if (data && data.length !== 0) {
                AlertUtil.showYes("Success", "KYC submitted successfully",
                    "Yes", () => {
                        NavigationService.navigateToTab("FIAT");
                    })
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
            maxWidth: 600,
            maxHeight: 600,
            mediaType: 'photo',
            quality: 0.6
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
            AlertUtil.showAttention("Please fill in all required fields")
        }
    }

    isValid() {
        const { fullName, icPassport, phone, frontPhoto, backPhoto, selfiePhoto, showName } = this.state;
        let isValid = true;
        if (showName) if (!fullName) isValid = false;
        if (!icPassport) isValid = false;
        if (!phone) isValid = false;
        if (!frontPhoto) isValid = false;
        if (!backPhoto) isValid = false;
        if (!selfiePhoto) isValid = false;
        return isValid;
    }

    render() {
        const { toggleCheckBoxAge } = this.state;
        return (

            <AppContainer
                enableToolbar
                enableBack
                toolbarTitle="Kyc submission"
                showLoading={this.state.showLoading}>

                <CardBackground animationType={'fadeInUpBig'}>
                    <ScrollView showsVerticalScrollIndicator={false}>
                        <View>
                            <Text style={[styles.title, { paddingBottom: 24 }]}>Please fill in all required fields.</Text>

                            {this.state.showName &&
                                <FormInput
                                    title={'Full legal name'}
                                    placeholder="Full name"
                                    value={this.state.fullName}
                                    onChangeText={(fullName) => {this.setState({ fullName })}}
                                />
                            }

                            <FormInput
                                containerStyle={{marginTop: Styles.h20}}
                                title={'IC or passport number'}
                                placeholder="IC / Passport number"
                                value={this.state.icPassport}
                                onChangeText={(icPassport) => {this.setState({ icPassport })}}
                            />
                            
                            <FormInput
                                containerStyle={{marginTop: Styles.h20}}
                                title={'Phone number'}
                                placeholder="Phone number"
                                keyboardType='phone-pad'
                                value={this.state.phone}
                                onChangeText={(phone) => {this.setState({ phone })}}
                            />
                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 8 }}>
                                <Text style={{ fontSize: Styles.fs16 }}>Front ID photo: {this.state.frontPhoto && <Text style={{ fontSize: 12, color: Colors.black50 }}>Uploaded!</Text>}</Text>
                                <AppButton
                                    titleStyle={{fontSize: Styles.fs14}}
                                    title="Upload"
                                    containerStyle={{ backgroundColor: Colors.primary, margin: 0, padding: 4, height: 30 }}
                                    onPress={() => { this.uploadImage(0) }}
                                />
                            </View>
                            {this.state.frontPhoto.length > 0 &&
                                <Image
                                    style={styles.image}
                                    source={{ uri: this.state.frontPhoto }}
                                />
                            }

                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 8 }}>
                                <Text style={{ fontSize: Styles.fs16 }}>Back ID photo: {this.state.backPhoto && <Text style={{ fontSize: 12, color: Colors.black50 }}>Uploaded!</Text>}</Text>
                                <AppButton
                                    titleStyle={{fontSize: Styles.fs14}}
                                    title="Upload"
                                    containerStyle={{ backgroundColor: Colors.primary, margin: 0, padding: 4, height: 30 }}
                                    onPress={() => { this.uploadImage(1) }}
                                />
                            </View>
                            {this.state.backPhoto.length > 0 &&
                                <Image
                                    style={styles.image}
                                    source={{ uri: this.state.backPhoto }}
                                />
                            }

                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 8 }}>
                                <Text style={{ fontSize: Styles.fs16 }}>Selfie photo: {this.state.selfiePhoto && <Text style={{ fontSize: 12, color: Colors.black50 }}>Uploaded!</Text>}</Text>
                                <AppButton
                                    titleStyle={{fontSize: Styles.fs14}}
                                    title="Upload"
                                    containerStyle={{ backgroundColor: Colors.primary, margin: 0, padding: 4, height: 30 }}
                                    onPress={() => { this.uploadImage(2) }}
                                />
                            </View>

                            {this.state.selfiePhoto.length > 0 &&
                                <Image
                                    style={styles.image}
                                    source={{ uri: this.state.selfiePhoto }}
                                />
                            }

                            <View style={{ flex: 1 }} />

                            <AppButton
                                title={"Continue"}
                                containerStyle={{ backgroundColor: Colors.primary, marginTop: 40 }}
                                onPress={() => { this.onContinuePress() }}
                            />

                            <PhotoOption
                                show={this.state.showPhotoOption}
                                onClosePress={() => { this.setState({ showPhotoOption: false }) }}
                                onOptionSelect={this.onOptionSelect}
                            />
                        </View>
                    </ScrollView>
                </CardBackground>

            </AppContainer>
        )
    }
}

const styles = StyleSheet.create({
    title: {
        textAlign: 'center',
        padding: Styles.w4,
        color: Colors.black60,
        fontSize: Styles.fs14
    },
    image: {
        width: responsiveWidth(80),
        height: responsiveWidth(50.7),
        resizeMode: 'contain',
        borderRadius: 24,
        backgroundColor: Colors.black10
    },
})


const mapStateToProps = store => ({
    getKycStatusData: Actions.getKycStatus(store),
    getKycSubmitData: Actions.getKycSubmit(store),
});

const mapDispatchToProps = {
    onKycSubmit: Actions.kycSubmit,
};


export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(FiatKyc);

