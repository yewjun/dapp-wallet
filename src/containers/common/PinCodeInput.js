import React from 'react';
import {
    StyleSheet,
} from 'react-native';
import SmoothPinCodeInput from 'react-native-smooth-pincode-input';
import * as Animatable from 'react-native-animatable';

import Colors from '../../constants/Colors';
import Styles from '../../constants/Styles';

const PinCodeInput = (props) => {
    return (
        <Animatable.View animation={props.animation?'fadeInDown':undefined}>
            <SmoothPinCodeInput
                value={props.pin}
                codeLength={6}
                cellSize={Styles.w48}
                password mask="﹡"
                cellStyleFocused={styles.cellStyleFocused}
                cellStyle={styles.cellStyle}
                textStyle={styles.text}
                keyboardType="numeric"
                restrictToNumbers
                onTextChange={props.onTextChange}
            />
        </Animatable.View>
    )
}


const styles = StyleSheet.create({
    cellStyleFocused: {
        borderColor: Colors.accent,
        borderWidth: Styles.w2,
    },
    cellStyle: {
        flex: 1,
        backgroundColor: Colors.white20,
        marginHorizontal: Styles.w4,
        borderRadius: 6,
    },
    text: {
        fontSize: Styles.fs18, 
        textAlign: 'center', 
        color: Colors.white,
    }
})

export default PinCodeInput;