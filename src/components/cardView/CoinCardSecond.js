import React from 'react';
import {
    View,
    Text,
    Image,
    StyleSheet,
} from 'react-native';
import Spinner from 'react-native-spinkit';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'
import { faCheckCircle } from '@fortawesome/free-solid-svg-icons';

import Colors from '../../constants/Colors';
import Styles from '../../constants/Styles';

const CoinCardSecond = (props) => {
    return (
        <View style={[styles.container, {...props.containerStyle}]}>
            <View style={styles.topContainer}>
                <Image
                    source={props.image}
                    style={[styles.icon]} />
                <Text style={styles.symbol}>{props.coinName}</Text>
                {props.showStatus &&
                <View style={{marginLeft: Styles.w4}}>
                    {props.isLoading ? 
                        <Spinner
                            type={'Circle'}
                            size={Styles.w16}
                            color={Colors.white}
                        />
                        :
                        <View style={{backgroundColor: Colors.white, borderRadius: 40}}>
                            <FontAwesomeIcon icon={faCheckCircle} color={'green'} size={Styles.w20}/>
                        </View>
                    }
                </View>
                }
            </View>
            {props.child}
            <Text style={{ fontSize: Styles.fs24, padding: Styles.w4 }}>{props.price}</Text>
            <Text style={{ fontSize: Styles.fs16, fontWeight: '300' }}>{props.priceUsd} USD</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        borderRadius: 10,
        backgroundColor: Colors.white,
        padding: Styles.w12,
        alignItems: 'center'
    },
    topContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center'
    },
    icon: {
        marginHorizontal: Styles.w8,
        height: Styles.w46,
        width: Styles.w46,
    },
    symbol: {
        fontSize: Styles.fs20,
    }
})

export default CoinCardSecond;