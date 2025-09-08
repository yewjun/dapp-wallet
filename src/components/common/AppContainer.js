import React from 'react';
import {
    View,
    ScrollView,
    StyleSheet,
} from 'react-native';

import AppStatusBar from '../../components/headers/AppStatusBar';
import Toolbar from '../../components/headers/Toolbar';
import Colors from '../../constants/Colors';
import LoadingView from '../../components/common/LoadingView';

export default class AppContainer extends React.Component {
    render({
        enableStatusBar = true,
        enableColorBackground = false,
        enableToolbar = true,
        enableScroll = false,
    } = this.props) {
        return (
            <View style={{ flex: 1, backgroundColor: enableColorBackground ? Colors.primary : Colors.appBackground }}>

                {/* {enableStatusBar && <AppStatusBar backgroundColor={Colors.primaryDark} barStyle="light-content" />} */}
                {enableStatusBar && <AppStatusBar backgroundColor={Colors.primaryDark} barStyle="light-content" />}

                {enableToolbar && <Toolbar {...this.props} />}

                {enableScroll ?
                    <ScrollView 
                        contentContainerStyle={{flexGrow: 1}}
                        nestedScrollEnabled={true}>
                        <View
                            style={[styles.container, { ...this.props.containerStyle }]}>

                            {this.props.children}
                        </View>
                    </ScrollView>
                    :
                    <View
                        style={[styles.container, { ...this.props.containerStyle, }]}>

                        {this.props.children}
                    </View>
                }
                <LoadingView {...this.props} />
            </View>
        )
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
})
