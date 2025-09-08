import React from 'react';
import { View, Dimensions, Text, Image } from 'react-native';
const close = require('../../assets/button/close.png');

const ScreenWidth = Dimensions.get("window").width;

class CardView extends React.Component {
    render() {
        return (
            <View style={[styles.cardView, { ...this.props.cardContainer }]}>
                <View style={{ marginTop: 10, marginHorizontal: 10, flexDirection: 'row' }}>
                    <Image source={close} style={styles.img} />
                    <Text style={{ marginHorizontal: 10, fontSize: 20, color: this.props.color }}>{this.props.cardTitle}</Text>
                </View>
                {this.props.children}
            </View>
        );
    }
}

const styles = {
    cardView: {
        position: 'relative',
        backgroundColor: 'white',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        shadowColor: 'rgb(150, 150, 150)',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.6,
        shadowRadius: 2,
        elevation: 20,
        flex: 3,
    },

}

export default CardView;