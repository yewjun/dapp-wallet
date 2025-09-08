
import React from 'react';
import {
    TouchableOpacity,
    View,
    Image,
    Text,
    StyleSheet,
} from 'react-native';
import Styles from '../../constants/Styles';
import Colors from '../../constants/Colors';


const IconTitleButton = (props) => {
    let enabled = props.onPress;
    let backgroundColor = enabled ? props.backgroundColor : Colors.black10;
    return (
        <TouchableOpacity
            disabled={!enabled}
            style={styles.container} onPress={props.onPress}>
            <View style={{ backgroundColor, borderRadius: 150, padding: Styles.w14 }}>
                <Image style={{ height: Styles.w28, width: Styles.w28, tintColor: Colors.white }}
                    source={props.icon} resizeMode='contain' />
            </View>
            <Text style={[styles.title, {textAlign: 'center'}]}>{props.title}</Text>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginHorizontal: Styles.w8,
    },
    title:{
        marginTop: Styles.h2,
        fontSize: Styles.fs13,
        color: Colors.black80
    }
})

export default React.memo(IconTitleButton);