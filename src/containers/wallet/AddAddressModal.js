import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity
} from 'react-native';
import Modal from "react-native-modal"
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faTimes } from '@fortawesome/free-solid-svg-icons';

import AppButton from '../../components/button/AppButton';
import Colors from '../../constants/Colors';
import Styles from '../../constants/Styles';


export default class AddAddressModal extends Component {
    constructor(props){
        super(props);
        this.state={
            label: '',
        }
    }

    onConfirmPress = () =>{
        const { label } = this.state;
        if(this.props.onConfirmPress) this.props.onConfirmPress(label);
    }   

    render(){
        return (
            <Modal 
                style={{marginVertical: 60}}
                isVisible={this.props.show}>
                <View style={{alignItems: 'flex-end'}}>
                    <TouchableOpacity 
                        onPress={this.props.onClosePress}
                        style={{padding: Styles.w4, backgroundColor: Colors.white, borderRadius: 150}}>
                        <FontAwesomeIcon icon={faTimes} size={Styles.w20}/>
                    </TouchableOpacity>
                </View>
                <View style={{backgroundColor: Colors.white, borderRadius: 8, marginTop: Styles.h8}}>
                    <View style={{backgroundColor: Colors.primary, borderTopRightRadius: 8, borderTopLeftRadius: 8}}>
                        <Text style={{color: Colors.white, fontWeight: 'bold', fontSize: Styles.fs16, padding: Styles.w12, textAlign: 'center'}}>Add Address</Text>
                    </View>
                    <View style={{padding: Styles.w12}}>
                        <Text style={{fontSize: Styles.fs16}}>Please input address label</Text>
                        <TextInput
                            style={{backgroundColor: Colors.black10, marginTop: Styles.h8, padding: Styles.w8, height: Styles.h40, borderRadius: 8}}
                            placeholderTextColor={Colors.black30}
                            placeholder={'Label'}
                            value={this.state.label}
                            onChangeText={(label) => {this.setState({label})}}
                        />
                        <AppButton
                            containerStyle={{borderColor: Colors.primary, marginTop: Styles.h24}}
                            titleStyle={{color: Colors.primary}}
                            onPress={this.onConfirmPress}
                            title='Confirm'
                        />
                    </View>
                </View>
            </Modal>
        )
    }
}