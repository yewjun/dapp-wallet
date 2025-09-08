import React from 'react';
import {
    Text,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';

import Colors from '../../constants/Colors';
import Styles from '../../constants/Styles';

const AppButton = (props) => {
    return (
        <TouchableOpacity
            {...props}
            style={[styles.container, { ...props.containerStyle }]}
            onPress={props.onPress} >
            <Text style={[styles.title, { ...props.titleStyle }]}>{props.title}</Text>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'transparent',
        height: Styles.h44 < 32? 32:Styles.h44,
        borderRadius: 10,
        borderColor: Colors.white70,
        borderWidth: Styles.w1,
    },
    title: {
        color: Colors.white,
        fontSize: Styles.fs16,
    },
})

export default React.memo(AppButton);