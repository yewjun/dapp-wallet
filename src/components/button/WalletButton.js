import React from 'react';
import {
    Text,
    TouchableOpacity
} from 'react-native';

import Colors from '../../constants/Colors';
import Styles from '../../constants/Styles';

class WalletButton extends React.Component {
    render() {
        return (
            <TouchableOpacity
                {...this.props}
                style={[styles.container, { ...this.props.containerStyle }]}
                onPress={this.props.onPress} >
                <Text style={[styles.titleStyle, { ...this.props.titleStyle }]}>{this.props.title}</Text>
            </TouchableOpacity>
        )
    }
}

const styles = {
    container: {
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: Colors.primary,
        height: Styles.h44 < 32? 32:Styles.h44,
        borderRadius: 10,
    },
    titleStyle: {
        color: Colors.white,
        fontSize: Styles.fs16,
    },

}

export default WalletButton;