import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
} from 'react-native';
import { connect } from 'react-redux';
import * as Animatable from 'react-native-animatable';
import {
    PlaceholderContainer,
    Placeholder
} from 'react-native-loading-placeholder';
import LinearGradient from 'react-native-linear-gradient';
import Spinner from 'react-native-spinkit';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'
import { faCheckCircle } from '@fortawesome/free-solid-svg-icons';

import Actions from '../../actions';
import { ellipsis, roundDown } from '../../utils/Util';
import Colors from '../../constants/Colors';
import Styles from '../../constants/Styles';

const WalletItemView = (props) => {
    let isLoading = props.isLoading;
    let item = props.item;
    let index = props.index;
    const Gradient = () => {
        return (
            <LinearGradient
                colors={[Colors.white10, Colors.white30, Colors.white50]}
                start={{ x: 0.0, y: 0.0 }}
                end={{ x: 1.0, y: 0.0 }}
                style={{
                    flex: 1,
                    width: 120
                }}
            />
        );
    };
    if (item.isPlaceholder) {
        return (
            <Animatable.View animation={'fadeInLeft'}>
                <PlaceholderContainer
                    style={{ ...styles.container, backgroundColor: Colors.black10, padding: 0, margin: 0 }}
                    animatedComponent={<Gradient />}
                    duration={600}
                    delay={10}>

                    <Placeholder style={{ width: '100%', height: Styles.h60 }} />

                    <View style={styles.coinPlaceholderContainer}>
                        <Placeholder style={[styles.icon, { borderRadius: 180 }]} />
                        <Placeholder style={{ ...styles.coin, width: Styles.w100, height: Styles.fs20, borderRadius: 6 }} />
                        <View style={{ flex: 1 }} />
                        <View style={{ alignItems: 'flex-end' }}>
                            <Placeholder style={{ width: Styles.w160, height: Styles.fs14, borderRadius: 6 }} />
                            <Placeholder style={{ width: Styles.w80, height: Styles.fs14, marginTop: Styles.h2, borderRadius: 6 }} />
                        </View>
                    </View>
                </PlaceholderContainer>
            </Animatable.View>
        )
    } else {
        return (
            <Animatable.View animation={'fadeInRight'} delay={index * 200}>
                <TouchableOpacity style={[styles.container, { backgroundColor: item.color }]}
                    onPress={props.onPress}>
                    <View style={styles.iconContainer}>
                        <Image source={item.logoUrl ? { uri: item.logoUrl } : item.image} style={styles.icon} />
                    </View>
                    <Text style={styles.coin} key={index}>{item.symbol}</Text>
                    {/* {isLoading ? 
                    <Spinner
                        type={'Circle'}
                        size={Styles.w16}
                        color={Colors.white}
                    />
                    :
                    <View style={{backgroundColor: Colors.white, borderRadius: 40}}>
                        <FontAwesomeIcon icon={faCheckCircle} color={'green'} size={Styles.w20}/>
                    </View>
                    } */}

                    <View style={{ alignItems: 'flex-end', flex: 1 }}>
                        <Text style={{ fontSize: Styles.fs14 }}> {`${roundDown(item.balance)} ${item.symbol}`}</Text>
                        <Text style={{ marginTop: Styles.h2, fontSize: Styles.fs14 }}>{(item.price).toFixed(2)} USD</Text>
                    </View>
                </TouchableOpacity>
            </Animatable.View>
        )
    }
}


const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Styles.w10,
        borderRadius: 10,
        marginBottom: Styles.h4,
        marginHorizontal: Styles.w10
    },
    icon: {
        height: Styles.w40,
        width: Styles.w40,
    },
    iconContainer: {
        backgroundColor: Colors.white,
        borderRadius: 40,
        padding: Styles.w4,
    },
    coin: {
        fontSize: Styles.fs20,
        marginRight: Styles.w8,
        marginLeft: Styles.w8,
    },
    coinPlaceholderContainer: {
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        padding: Styles.w10,
        position: 'absolute',
        zIndex: 1,
    }
})

const mapStateToProps = store => ({
    getAllPairPriceData: Actions.getAllPairPrice(store),
});

const mapDispatchToProps = {
};

export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(WalletItemView);