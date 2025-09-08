import React from 'react';
import { StyleSheet } from 'react-native';
import * as Animatable from 'react-native-animatable';
import Styles from '../../constants/Styles';

const CardBackground = (props) => {
    let animation = props.animation?props.animationType?props.animationType:'fadeInRightBig':undefined
    return (
        <Animatable.View style={styles.container} animation={animation}>
            {props.children}
        </Animatable.View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
        borderRadius: 24,
        shadowColor: 'rgb(150, 150, 150)',
        shadowOffset: { width: 1, height: 1 },
        shadowOpacity: 0.5,
        shadowRadius: 2,
        elevation: 2,

        margin: Styles.w12,
        padding: Styles.w20,
    },
})

export default CardBackground;