import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity
} from 'react-native';
import AppContainer from '../../components/common/AppContainer';
import Colors from '../../constants/Colors';
import NavigationService from '../../navigator/NavigationService';
import Styles from '../../constants/Styles';
import ProfileItemView from './ProfileItemView';

class Security extends Component {
    render() {
        return (
            <AppContainer
                enableToolbar={true}
                enableBack={true}
                toolbarTitle="Security">

                <View style={styles.container}>
                    <ProfileItemView
                        onPress={() => { NavigationService.navigate('AccountDetails') }}
                        title={'Account Details'}
                    />
                </View>
            </AppContainer>
        )
    }
}



const styles = StyleSheet.create({
    container: {
        flex: 1,
        margin: Styles.w24,
    },
})

export default Security;