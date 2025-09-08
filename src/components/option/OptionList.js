import React, {Component} from 'react';
import {View, 
  Text, 
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { connect } from 'react-redux';

import Actions from '../../actions';
import Modal from "react-native-modal"
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome'
import colors from '../../constants/Colors'
import { faTimes } from '@fortawesome/free-solid-svg-icons';
import Styles from '../../constants/Styles';

class OptionList extends Component {
  render({show = false, optionList = []} = this.props) {
    return (
        <Modal
            style={{justifyContent: 'center'}}
            isVisible={show}>
            {this.props.onClosePress &&
            <View style={{alignItems: 'flex-end', marginBottom: Styles.h12}}>
                <TouchableOpacity onPress={this.props.onClosePress}
                    style={{padding: Styles.w8, backgroundColor: "#232323", borderRadius: 150}}>
                    <FontAwesomeIcon icon={faTimes} color={colors.white} size={Styles.w20}/>
                </TouchableOpacity>
            </View>
            }
            <FlatList
                style={{
                backgroundColor:"#232323",
                flexGrow: 0}}
                data={ optionList }
                renderItem={({item, index}) => {
                    // let name = this.props.messages[item.name]
                    let name = item.name;
                    return (
                        <View style={{borderTopColor: colors.white40, borderTopWidth: index==0?0:0.5}}>
                            <TouchableOpacity onPress={() => this.props.onItemSelected(item)}>
                                <Text style={{fontSize: Styles.fs16, color: 'white', paddingVertical: Styles.w16, textAlign: 'center'}}>
                                    {name? name:item.name}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}}
                keyExtractor={(item, index) => `${item.name}${index}`}
            />
        </Modal>
    );
  }
}




const mapStateToProps = store => ({
    // messages: Actions.getAppLanguage(store).messages,
});

const mapDispatchToProps = {
};

export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(OptionList);