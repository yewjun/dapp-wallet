import React, { Component } from 'react';
import { connect } from 'react-redux';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity
} from 'react-native';
import Colors from '../../constants/Colors';
import Styles from '../../constants/Styles';

const rightButton = require('../../assets/button/rightButton.png');

const ProfileItemView = (props) => {
    let disabled = !props.onPress;
    return (
        <TouchableOpacity 
            disabled={disabled}
            onPress={props.onPress}
            style={[styles.container, {...props.containerStyle}]}>
            <Text style={styles.title}>{props.title}</Text>
            <Image source={rightButton} style={styles.icon}/>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: Styles.w12,
        borderRadius: 10,
        backgroundColor: Colors.primary,
        marginBottom: Styles.h12,
    },
    title: {
        color: Colors.white,
        fontSize: Styles.fs16,
    },
    icon: {
        height: Styles.w28,
        width: Styles.w28,
    }
})

export default ProfileItemView;
