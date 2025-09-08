import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
} from 'react-native';

import Colors from '../../constants/Colors';
import Styles from '../../constants/Styles';

const DepositTabLayout = (props) => {
    let tabList = props.tabList;
    let selectedTabId = props.selectedTabId;
    if(selectedTabId > 0)
    return (
        <View style={styles.container}>
            {tabList.map((tab, index) => {
                let isSelected = selectedTabId === tab.id;
                let backgroundColor = isSelected ? Colors.green : Colors.black10;
                let color = isSelected ? Colors.white : Colors.black40
                return (
                    <TouchableOpacity onPress={() => props.onTabSelected(tab)}
                        key={`${tab}${index}`}
                        style={[styles.tab, { backgroundColor }]}>
                        <Text style={{ color, fontSize: Styles.fs14}}>{tab.name}</Text>
                    </TouchableOpacity>
                )
            })}
        </View>
    )
    else return null
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: Styles.h20
    },
    tab: {
        paddingHorizontal: Styles.w16,
        paddingVertical: Styles.h4,
        borderRadius: 4,
        margin: Styles.w4,
    },
})

export default DepositTabLayout;