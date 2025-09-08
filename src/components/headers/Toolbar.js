import React from 'react';
import {
    View,
    TouchableOpacity,
    Text,
    StyleSheet,
} from 'react-native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'
import { faChevronLeft } from '@fortawesome/free-solid-svg-icons'

import Colors from '../../constants/Colors';
import NavigationService from '../../navigator/NavigationService';
import Styles from '../../constants/Styles';


const Toolbar = (props) =>  {
    return (
        <View style={[styles.container]}>
            {props.enableBack &&
                <TouchableOpacity onPress={() => { NavigationService.goBack() }} style={styles.iconContainer}>
                    <FontAwesomeIcon icon={faChevronLeft} color={Colors.white70} size={Styles.w18}/>
                </TouchableOpacity>
            }

            <Text Text style={[styles.title]}>{props.toolbarTitle}</Text>

            {props.kycStatus ?
                <TouchableOpacity 
                    disabled={!props.onKycStatusPress}
                    onPress={props.onKycStatusPress}>
                    <Text style={styles.kycStatus}>{props.kycStatus}</Text>
                </TouchableOpacity>
                
                :
                null
            }

            {props.rightIcon &&
                <TouchableOpacity 
                    disabled={!props.rightIconPress}
                    onPress={props.rightIconPress}>
                    <FontAwesomeIcon icon={props.rightIcon} color={Colors.white70} size={Styles.w18}/>
                </TouchableOpacity>
            }
            {props.rightView}

        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        height: Styles.h52 < 40? 40:Styles.h52,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.primary,
        paddingHorizontal: Styles.w16
    },
    iconContainer: {
        paddingRight: Styles.w12
    },
    title: {
        fontSize: Styles.fs18,
        fontWeight: '400',
        flex: 1,
        color: Colors.title,
        textTransform: 'uppercase',
    },
    kycStatus: {
        color: Colors.title,
        textTransform: 'uppercase',
        fontWeight: '400',
        fontSize: Styles.fs14
    }
})

export default Toolbar;