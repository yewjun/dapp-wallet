import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    PermissionsAndroid,
} from 'react-native';
import { connect } from 'react-redux';

import Actions from '../../actions';
import PopOutModal from '../modal/PopOutModal';
import Colors from '../../constants/Colors';

class PhotoOption extends React.Component {

    onOptionSelect = (option) => {
        if (option === Options.CAMERA) {
            if (Platform.OS == 'android') {
                this.requestCameraPermission(option);
            } else {
                if (this.props.onOptionSelect) this.props.onOptionSelect(option)
            }
        } else {
            if (this.props.onOptionSelect) this.props.onOptionSelect(option)
        }
    }

    requestCameraPermission = async (option) => {
        try {
            const granted = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.CAMERA,
                {
                    title: 'Camera Permission',
                    message: 'BOCT needs to access your camera',
                    buttonNegative: 'Cancel',
                    buttonPositive: 'Ok'
                }
            );
            if (granted === PermissionsAndroid.RESULTS.GRANTED) {
                if (this.props.onOptionSelect) this.props.onOptionSelect(option)
                console.log("You can use the camera");
            } else {
                console.log("Camera permission denied");
            }
        } catch (err) {
            console.warn(err);
        }
    };



    render() {
        return (
            <PopOutModal
                {...this.props}>
                <View>
                    <TouchableOpacity
                        onPress={() => { this.onOptionSelect(Options.CAMERA) }}
                        style={[styles.optionContainer, { borderTopRightRadius: 8, borderTopLeftRadius: 8 }]}>
                        <Text style={styles.font}>{'Camera'}</Text>
                    </TouchableOpacity>
                    <View style={{ height: 1, backgroundColor: Colors.white30 }} />
                    <TouchableOpacity
                        onPress={() => { this.onOptionSelect(Options.GALLERY) }}
                        style={[styles.optionContainer, { borderBottomRightRadius: 8, borderBottomLeftRadius: 8 }]}>
                        <Text style={styles.font}>{'Gallery'}</Text>
                    </TouchableOpacity>
                </View>
            </PopOutModal>
        )
    }
}

export const Options = {
    CAMERA: 'camera',
    GALLERY: 'gallery',
}


const styles = StyleSheet.create({
    font: {
        color: Colors.white,
        fontSize: 16,
    },
    optionContainer: {
        paddingVertical: 16,
        alignItems: 'center',
    }
})

const mapStateToProps = store => ({
});

const mapDispatchToProps = {

};

export default connect(mapStateToProps, mapDispatchToProps)(PhotoOption);