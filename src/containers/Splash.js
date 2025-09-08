import React from 'react';
import {
    View,
    Text,
    ActivityIndicator,
    Image,
    StyleSheet,
} from 'react-native';
import { connect } from 'react-redux';
import * as Animatable from 'react-native-animatable';
// import NavigationBar from 'react-native-navbar-color';

import Actions from '../actions';
import AppContainer from '../components/common/AppContainer';
import Colors from '../constants/Colors';
import NavigationService from '../navigator/NavigationService';

import { PIN_TYPE, SMARTBIT_SERVICE } from '../constants/Constants';
import SqliteService, { DEFAULT_COLUMN } from "../services/SqliteService";
import SmartBit from '../services/api/SmartBit';
import { hasSeed } from '../utils/Authentication';
import AlertUtil from '../utils/AlertUtil';
import Styles from '../constants/Styles';

const logoTitle = require('../assets/home.png');

class Splash extends React.Component {

    componentDidMount() {
        setTimeout(() => { NavigationService.navigate('SplashCont') }, 1000);
    }

    render() {
        return (
            <AppContainer
                enableColorBackground={true}
                enableToolbar={false}
                containerStyle={styles.container}>

                <Animatable.View style={{ alignItems: 'center', flexDirection: 'row' }} animation={'zoomIn'}>
                    <Image source={logoTitle} style={{ margin: 8, width: Styles.w120, height: Styles.w120}} />
                    <View>
                        <Text style={styles.title}>BOCT</Text>
                        <Text style={styles.subtitle}>Base on Credit Token</Text>
                    </View>
                </Animatable.View>

                {/* <ActivityIndicator size="large" color={Colors.accent} style={{ marginTop: 30 }} /> */}

                <View />
            </AppContainer>
        )
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',

    },
    title: {
        color: Colors.white,
        fontSize: Styles.fs64,
        fontWeight: 'bold',
    },
    subtitle: {
        color: Colors.white,
        fontSize: Styles.fs18,
        marginTop: -Styles.h8,
    }
})

const mapStateToProps = store => ({
    getAppLanguageData: Actions.getAppLanguage(store),
});

const mapDispatchToProps = {
};

export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(Splash);
