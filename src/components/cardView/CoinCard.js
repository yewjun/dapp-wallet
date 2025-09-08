import React from 'react';
import { 
    View, 
    Text, 
    Image,
    StyleSheet,
 } from 'react-native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faEllipsisH } from '@fortawesome/free-solid-svg-icons';

import Colors from '../../constants/Colors';
import { COIN_IMAGES } from '../../constants/Constants';

class CoinCard extends React.Component {
    render() {
        // console.log("Props: ", this.props);
        return (
            <View style={styles.container}>
                <View style={styles.topContainer}>
                    <Image 
                        source={COIN_IMAGES[this.props.symbol]}
                        style={[styles.icon]} />
                    <View style={{flex: 1, marginLeft: 12}}>
                        <Text style={{ fontSize: 20 }}>{this.props.coinName}</Text>
                        <Text>{this.props.address}</Text>
                    </View>
                    {/* <FontAwesomeIcon icon={faEllipsisH} style={styles.icon} /> */}
                </View>
                <Text style={{ textAlign: 'right', fontSize: 24, padding: 10 }}>{this.props.price}</Text>
            </View>
        );
    }
}

const styles = StyleSheet.create({
    container: {
        borderRadius: 10,
        backgroundColor: Colors.white,
        padding: 16
    },
    topContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between'
    },
    icon: {
        margin: 6,
    },
})

export default CoinCard;