import React, { useState} from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Image,
    StyleSheet,
} from 'react-native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faTimes } from '@fortawesome/free-solid-svg-icons';
import Modal from "react-native-modal"

import FormInput from '../../components/input/FormInput';
import ThemeButton from '../../components/button/ThemeButton';
import Colors from '../../constants/Colors';
import Styles from '../../constants/Styles';
import {ETHEREUM_SERVICE, TRON_SERVICE} from '../../constants/Constants';

const AddToken = (props) => {
    const ethNetworkId = global.isTestnet ? 5 : 2;
    const trxNetworkId = global.isTestnet ? 6 : 3;
    const networkId = props.selectedNetworkId;

    const [ visible, setVisible ] = useState(false);
    const [ token, setToken ] = useState('');
    const [ errorMessage, setErrorMessage ] = useState('');
    
    const onSubmitPress = async (addr) => {
        setErrorMessage("")
        switch(networkId) {
            case ethNetworkId: 
                let ethereumService = global.services[ETHEREUM_SERVICE]
                let ethResult = await ethereumService.addToken(addr)
                if(ethResult?.status) {
                    setVisible(false);
                }else{
                    setErrorMessage(ethResult?.message)
                }
                break;
            case trxNetworkId:
                let tronService = global.services[TRON_SERVICE]
                let trxResult = await tronService.addToken(addr)
                if(trxResult?.status) {
                    setVisible(false);
                }else{
                    setErrorMessage(trxResult?.message)
                }
                break;
        }
    }

    if(networkId === ethNetworkId || networkId === trxNetworkId){
        return (
            <TouchableOpacity 
                onPress={() => setVisible(true)}>
                <Image source={require('../../assets/wallet/add_token.png')} style={styles.image}/>
                <AddTokenModal
                    visible={visible}
                    errorMessage={errorMessage}
                    onSetErrorMessage={setErrorMessage}
                    contractType={networkId === ethNetworkId ? 'ERC20' : networkId === trxNetworkId && 'TRC20'}
                    onClosePress={() => setVisible(false)}
                    onSubmitPress={onSubmitPress}
                />
            </TouchableOpacity>
        )
    }
     else 
    return null
}

export default AddToken;

const AddTokenModal = (props) => {
    const [ token, setToken ] = useState('');
    return (
        <Modal isVisible={props.visible}>
            <View style={{alignItems: 'flex-end'}}>
                <TouchableOpacity 
                    onPress={props.onClosePress}
                    style={{justifyContent: 'center', alignItems: 'center',
                        backgroundColor: Colors.white, borderRadius: 150, width: Styles.w24, height: Styles.w24}}>
                    <FontAwesomeIcon icon={faTimes} size={Styles.w20}/>
                </TouchableOpacity>
            </View>
            <View style={{backgroundColor: Colors.white, borderRadius: 12, marginTop: Styles.h12, padding: Styles.w16}}>
                <FormInput
                    title={'Add Token'}
                    value={token}
                    placeholder={`${props.contractType} Token Address`}
                    onChangeText={(token) => {setToken(token); props.onSetErrorMessage("")}}
                />
                {
                    props.errorMessage !== '' && (
                        <Text style={{paddingTop: Styles.w16, paddingBottom: Styles.w16, color: Colors.red}}>{props.errorMessage}</Text>
                    )
                }
                <ThemeButton
                    containerStyle={{marginTop: Styles.h20}}
                    title={'Submit'}
                    onPress={() => props.onSubmitPress(token)}
                />
            </View>
        </Modal>
    )
}

const styles = StyleSheet.create({
    image: {
        height: Styles.w36,
        width: Styles.w36,
    }
})