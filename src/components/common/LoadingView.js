import React from 'react';
import {
    View,
    ActivityIndicator,
    StyleSheet,
    Text,
} from 'react-native';
import Modal from "react-native-modal"

import Colors from '../../constants/Colors';
import Styles from '../../constants/Styles';

const LoadingView = (props) => {
    let loadingColor = props.loadingColor? loadingColor : Colors.primary_light;
        return (
            <Modal isVisible={props.showLoading}>
                <View style={[styles.container, {...props.containerStyle}]}>
                    <ActivityIndicator size="large" color={Colors.white}/>
                    {props.loadingTitle && <Text style={styles.title}>{props.loadingTitle}</Text>}
                </View>
            </Modal>
        );
}

const styles = StyleSheet.create({
    container:{
        justifyContent: 'center', 
        alignItems: 'center', 
    },
    title: {
        marginTop: Styles.h8,
        fontSize: Styles.fs14,
        color: Colors.white,
        textAlign: 'center',
    }
})

export default LoadingView;
