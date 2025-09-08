import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
} from 'react-native';
import Modal from "react-native-modal"
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'
import { faTimes } from '@fortawesome/free-solid-svg-icons';

import Colors from '../../constants/Colors';

export default class PopOutModal extends React.Component {
    render() {
        return (
            <Modal
                style={{ paddingHorizontal: 20, paddingVertical: 40 }}
                isVisible={this.props.show}>
                <View>
                    <View style={{ flexDirection: 'row', justifyContent: 'flex-end' }}>
                        <TouchableOpacity
                            onPress={this.props.onClosePress}
                            style={{ backgroundColor: Colors.black90, borderRadius: 150, padding: 8 }}>
                            <FontAwesomeIcon icon={faTimes} color={Colors.white} size={16} />
                        </TouchableOpacity>
                    </View>
                    <View style={{ backgroundColor: Colors.black90, marginTop: 20, borderRadius: 8, paddingHorizontal: 8 }}>
                        {this.props.children}
                    </View>
                </View>
            </Modal>
        )
    }
}