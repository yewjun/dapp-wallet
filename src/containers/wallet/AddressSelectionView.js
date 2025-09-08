import React, { useState, useLayoutEffect, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
} from 'react-native';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faCaretDown } from '@fortawesome/free-solid-svg-icons';

import AddressModal from './AddressModal';

import Styles from '../../constants/Styles';
import Colors from '../../constants/Colors';

const AddressSelectionView = (props) => {
    const [show, setShow] = useState(false);
    // const [address, setAddress] = useState('');

    // useEffect(() => {
    //     if(props.addressList && props.addressList.length > 0) {
    //         setAddress(props.addressList[0].address)
    //     }
    //   }, []);
    
    const onAddressSelected = (selectedAddress) => {
        setShow(false);
        // setAddress(selectedAddress.address);
        if(props.onAddressSelected) props.onAddressSelected(selectedAddress);
    }

    let address = props.selectedAddress?props.selectedAddress.address:'';
    return (
        <View style={{marginTop: Styles.h16, marginBottom: Styles.h8, alignItems: 'center'}}>
            <TouchableOpacity onPress={() => setShow(true)}
                style={{flexDirection: 'row', alignItems: 'center'}}>
                <Text style={{fontSize: Styles.fs16, textAlign: 'center', paddingHorizontal: Styles.w8}}>{address}</Text>
                <FontAwesomeIcon icon={faCaretDown} size={Styles.w20} style={{ alignItems: 'center' }} />
            </TouchableOpacity>

            <AddressModal
                show={show}
                addressList={props.addressList}
                onAddressSelected={onAddressSelected}
                onClosePress={() => setShow(false)}
            />
        </View>
)
}

export default AddressSelectionView;