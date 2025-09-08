import React from 'react';
import { View, Dimensions, Image, Text } from 'react-native';
import Colors from '../../constants/Colors';

const screenWidth = Dimensions.get("window").width;


class Header extends React.Component {
    render() {
        return (
            <View style={styles.container}>
                <Text style={[styles.text, { color: this.props.colorTitle }]}>{this.props.title}</Text>
            </View>
        )
    }
}

const styles = {
    container: {
        backgroundColor: Colors.primary,
        width: screenWidth,
        height: 70,
    },

    text: {
        fontSize: 26,
        padding: 20
    }

}

export default Header;