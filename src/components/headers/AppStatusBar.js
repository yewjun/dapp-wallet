import React, { Component } from 'react';
import {
    View,
    StatusBar,
    Platform,
    Dimensions,
} from 'react-native';

class AppStatusBar extends Component {
    render() {
        return (
            <View style={[styles.statusBar, { backgroundColor: this.props.backgroundColor }]}>
                <StatusBar translucent backgroundColor={this.props.backgroundColor} {...this.props} />
            </View>
        )
    }
}

const X_WIDTH = 375;
const X_HEIGHT = 812;

const XSMAX_WIDTH = 414;
const XSMAX_HEIGHT = 896;

const { height, width } = Dimensions.get('window');

const STATUSBAR_HEIGHT = Platform.select({
    ios: isIPhoneX() ? 44 : 20,
    android: StatusBar.currentHeight,
    default: 0
})

function isIPhoneX() {
    return Platform.OS === 'ios' && !Platform.isPad && !Platform.isTVOS
        ? width === X_WIDTH && height === X_HEIGHT || width === XSMAX_WIDTH && height === XSMAX_HEIGHT
        : false
}

const styles = {
    statusBar: {
        height: STATUSBAR_HEIGHT,
    },
}

export default AppStatusBar;
