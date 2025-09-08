import React from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    StyleSheet,
} from 'react-native';
import Colors from '../../constants/Colors';
import NavigationService from '../../navigator/NavigationService';
import Styles from '../../constants/Styles';

class StakingItemView extends React.Component {
    render() {
        let item = this.props.item;
        let title = item.title;
        let icon = require('../../assets/staking/algo.png');
        let percentage = item.percentage;
        let totalStaking = item.totalStaking;
        return (
            <View style={styles.container}>
                <View>
                    <View style={styles.description}>
                        <Image source={icon} style={{ margin: Styles.h10, height: Styles.w44, width: Styles.w44}} resizeMode='cover'/>
                        <Text style={{ fontSize: Styles.fs20, fontWeight: 'bold' }}>{title}</Text>
                    </View>
                    <TouchableOpacity style={styles.button} onPress={() => { NavigationService.navigate('ConfirmStake', { data: item }) }}>
                        <Text style={styles.buttonText}>Stake Now</Text>
                    </TouchableOpacity>
                </View>

                <View>
                    <View style={styles.description}>
                        <Text>Estimated APY</Text>
                        <Text style={styles.percentage}>{percentage}</Text>
                        <Text>Total Staking</Text>
                        <Text>{totalStaking}</Text>
                    </View>
                    <TouchableOpacity style={styles.button} onPress={() => { NavigationService.navigate('ConfirmClaim', { data: item }) }}>
                        <Text style={styles.buttonText}>Claim Reward</Text>
                    </TouchableOpacity>
                </View>
            </View>

        );
    }
}

const styles = StyleSheet.create({
    container: {
        marginTop: Styles.h10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-evenly',
        backgroundColor: Colors.white,
        borderRadius: 10,
        marginHorizontal: '3%',

        shadowColor: 'rgb(150, 150, 150)',
        shadowOffset: { width: 1, height: 1 },
        shadowOpacity: 1,
        shadowRadius: 2,
        elevation: 2,
    },
    description: {
        flex: 1,
        alignItems: 'center',
        margin: Styles.w6,
    },
    button: {
        width: Styles.w150,
        paddingVertical: Styles.w6,
        backgroundColor: '#F0F3F5',
        marginVertical: Styles.w8,
        borderRadius: 10

    },
    buttonText: {
        fontSize: Styles.fs16,
        textAlign: 'center'
    },
    percentage: {
        fontSize: Styles.fs24,
        color: Colors.tiffanyBlue
    }
})

export default StakingItemView;