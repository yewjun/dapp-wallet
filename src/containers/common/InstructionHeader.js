import React from 'react';
import {
    Text,
    StyleSheet,
} from 'react-native';
import * as Animatable from 'react-native-animatable';

import Colors from '../../constants/Colors';
import Styles from '../../constants/Styles';

const InstructionHeader = (props) => {
    return (
        <Animatable.View animation={props.animation? 'fadeInDown' : undefined}>
            {props.title &&
                <Text style={styles.title}>{props.title}</Text>
            }
            {props.description &&
                <Text style={styles.description}>{props.description}</Text>
            }
        </Animatable.View>
    )
}

const styles = StyleSheet.create({
    title: {
        textAlign: 'center',
        fontSize: Styles.fs20,
        fontWeight: '400',
        color: Colors.title,
        paddingBottom: Styles.h24
    },
    description: {
        color: Colors.white,
        textAlign: 'center',
        fontSize: Styles.fs16,
    },
})

export default React.memo(InstructionHeader)