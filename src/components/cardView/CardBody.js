import React from 'react';
import { View, Dimensions, Text, Image } from 'react-native';
import { Colors } from 'react-native/Libraries/NewAppScreen';
import BackButton from '../../assets/backButton/backButton.png';
import Styles from '../../constants/Styles';

class CardBody extends React.Component {
    render() {
        return (
            <View style={[styles.container, {...this.props.containerStyle}]}>
                {/* <View style={styles.backButtonContainer}>
                    <View style={{ flexDirection: 'row' }}>
                        <Image source={BackButton} />
                        <Text style={{ fontSize: 20, paddingHorizontal: 10, color: this.props.color }}>{this.props.title}</Text>
                    </View>
                    <View>
                        <Text style={{ fontSize: 18, color: Colors.black60 }}>{this.props.qr}</Text>
                    </View>
                </View> */}
                {this.props.children}
            </View>
        );
    }
}

const styles = {
    container: {
        position: 'relative',
        backgroundColor: 'white',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        shadowColor: 'rgb(150, 150, 150)',
        shadowOffset: { width: 1, height: 1 },
        shadowOpacity: 1,
        shadowRadius: 2,
        elevation: 8,
        flex: 1,
        padding: Styles.w20,
    },

    backButtonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    }
}

export default CardBody;