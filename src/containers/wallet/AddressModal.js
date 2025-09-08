import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity
} from 'react-native';
import Modal from "react-native-modal"
import Colors from '../../constants/Colors';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faTimes } from '@fortawesome/free-solid-svg-icons';
import Styles from '../../constants/Styles';

export default class AddressModal extends Component {
    render(){
        let addressList = this.props.addressList;
        return (
            <Modal 
                style={{marginVertical: 60}}
                isVisible={this.props.show}>
                <View style={{alignItems: 'flex-end'}}>
                    <TouchableOpacity 
                        onPress={this.props.onClosePress}
                        style={{justifyContent: 'center', alignItems: 'center',
                            backgroundColor: Colors.white, borderRadius: 150, width: Styles.w24, height: Styles.w24}}>
                        <FontAwesomeIcon icon={faTimes} size={Styles.w20}/>
                    </TouchableOpacity>
                </View>
                <FlatList
                    style={{flexGrow: 0, backgroundColor: Colors.white, borderRadius: 12, marginTop: Styles.h12}}
                    data={ addressList }
                    renderItem={({item, index}) => {
                        let isLast = index === addressList.length - 1;
                        let label = item.label && item.label.length > 0? item.label: '-';
                        let address = item.address;
                        return (
                            <View style={{borderBottomWidth: 1, borderBottomColor: isLast?null:Colors.black20}}>
                                <TouchableOpacity 
                                    style={styles.container}
                                    onPress={() => this.props.onAddressSelected(item)}>
                                    <Text style={{fontSize: Styles.fs16, width: '24%', textAlign: 'left'}}>{label}</Text>
                                    <Text style={{fontSize: Styles.fs16, flex: 1, textAlign: 'right'}}>{address}</Text>
                                </TouchableOpacity>
                            </View>
                        )
                    }}
                    keyExtractor={(item, index) => `${item.title}${index}`}
                    />
            </Modal>
        )
    }
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        padding: Styles.w12,
    }
})