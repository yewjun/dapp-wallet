import React from 'react';
import {
    Text,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';

import Colors from '../../constants/Colors';
import Styles from '../../constants/Styles';

class ThemeButton extends React.Component {
    render() {
        return (
            <TouchableOpacity
                {...this.props}
                style={[styles.container, { ...this.props.containerStyle }]}
                onPress={this.props.onPress} >
                <Text style={[styles.title, { ...this.props.titleStyle }]}>{this.props.title}</Text>
            </TouchableOpacity>
        )
    }
}

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.primary,
        height: Styles.h44 < 32? 32:Styles.h44,
        borderRadius: 8,
    },
    title: {
        color: Colors.white,
        fontSize: Styles.fs16,
    },
})

export default ThemeButton;