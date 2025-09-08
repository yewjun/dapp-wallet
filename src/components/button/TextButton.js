import React from 'react';
import {
    Text,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';

import Colors from '../../constants/Colors';
import Styles from '../../constants/Styles';

const TextButton = (props) => {
    return (
        <TouchableOpacity
            {...props}
            style={{ ...props.containerStyle }}
            onPress={props.onPress} >
            <Text style={[styles.title, { ...props.titleStyle }]}>{props.title}</Text>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    title: {
        color: Colors.white,
        fontSize: Styles.fs16,
        textAlign: 'center'
    },
})

export default React.memo(TextButton);