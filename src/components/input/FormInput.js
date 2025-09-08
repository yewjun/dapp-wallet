import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TextInput,
    TouchableOpacity
} from 'react-native';
import Colors from '../../constants/Colors';
import Styles from '../../constants/Styles';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faEyeSlash, faEye } from '@fortawesome/free-solid-svg-icons';

const FormInput = (props) => {
    const [hidePassword, setHidePassword] = useState(true);

    return (
        <View style={[styles.container, {...props.containerStyle}]}>
            <View style={{ flexDirection: 'row'}}>
                {props.title && <Text style={styles.title}>{props.title}</Text>}
                {props.subTitle && <Text style={styles.subtitle}>{props.subTitle}</Text>}
            </View>
            <View style={styles.inputContainer}>
                {!props.children ?
                    props.inputPress? 
                        <TouchableOpacity onPress={props.inputPress} style={{flex: 1}}>
                            <Text style={styles.input}>{props.value}</Text>
                        </TouchableOpacity>
                        :
                        <TextInput
                            {...props}
                            secureTextEntry={props.secureTextEntry && hidePassword}
                            style={styles.input}
                        />
                    :
                    props.children
                }
            
                {props.subValue &&  <Text style={styles.subvalue}>{props.subValue}</Text>}

                {props.secureTextEntry &&
                    <TouchableOpacity 
                        onPress={() => setHidePassword(!hidePassword)}>
                        <FontAwesomeIcon
                            icon={hidePassword ? faEyeSlash : faEye}
                            size={Styles.w20}
                            color={Colors.primary}
                        />
                    </TouchableOpacity>
                }

                {props.actionText && 
                    <TouchableOpacity 
                        onPress={props.actionTextPress}>
                        <Text style={styles.actionText}>{props.actionText}</Text>
                    </TouchableOpacity>
                }
                
                {props.actionImage && 
                    <TouchableOpacity 
                        onPress={props.actionImagePress}>
                        <Image source={props.actionImage} style={styles.icon} resizeMode='contain'/>
                    </TouchableOpacity>
                }

                {props.actionIcon && 
                    <TouchableOpacity 
                        onPress={props.actionIconPress}>
                        <FontAwesomeIcon icon={props.actionIcon} size={Styles.w20} color={Colors.primary}/>
                    </TouchableOpacity>
                }
                
            </View>
            
            {props.note && <Text style={[styles.note, {color: props.noteColor?props.noteColor:Colors.red}]}>{props.note}</Text>}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {

    },
    title: {
        flex: 1,
        fontSize: Styles.fs16, 
        color: Colors.black90, 
    },
    subtitle: {
        fontSize: Styles.fs13,
        fontWeight: '300',
    },
    input: {
        flex: 1,
        padding: 0,
        paddingHorizontal: Styles.w2,
        paddingVertical: Platform.OS === 'ios' ? Styles.w8 : 0,
        fontSize: Styles.fs16
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderColor: Colors.black20,
        borderWidth: 1,
        borderRadius: 6,
        paddingVertical: Styles.w6,
        paddingHorizontal: Styles.w12,
        fontSize: Styles.fs16,
        marginTop: Styles.h4,
    },
    text: {
        color: Colors.black60,
        fontSize: 20,
    },
    actionText:{
        color: Colors.purple,
        fontSize: Styles.fs14,
    },
    subvalue:{
        fontSize: Styles.fs14,
        marginHorizontal: Styles.w8,
    },
    icon: {
        height: Styles.w24,
        width: Styles.w24,
        marginHorizontal: Styles.w4,
    },
    note:{
        fontSize: Styles.fs14,
        color: Colors.red,
        marginTop: Styles.h2
    }
})


export default FormInput;

{/* <View style={styles.input}>
                            <TextInput
                                placeholder="Amount"
                                style={{ flex: 1, padding: 0 }}
                                value={this.state.sendAmount + ''}
                                onChangeText={(sendAmount) => { this.setState({ sendAmount }) }}
                            />
                            <Text style={{ paddingHorizontal: 8 }}>{coin.symbol}</Text>
                            <TouchableOpacity
                                onPress={() => { this.setState({ sendAmount: coin.balance }) }}>
                                <Text style={{ color: Colors.purple }}>MAX</Text>
                            </TouchableOpacity>
                        </View> */}