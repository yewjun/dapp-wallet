import React, { Component } from 'react';
import { connect } from 'react-redux';
import {
    View,
    StyleSheet,
} from 'react-native';

import Actions from 'actions';

import AppContainer from '../../components/common/AppContainer';
import ExportWallet from './ExportWallet';
import ProfileItemView from './ProfileItemView';
import SqliteService from "../../services/refactor/SqliteService";

import NavigationService from '../../navigator/NavigationService';
import AlertUtil from '../../utils/AlertUtil';
import Styles from '../../constants/Styles';
import Colors from '../../constants/Colors';

class Profile extends Component {

    constructor(props) {
        super(props);
        this.state={
            showExport: false,
        }
        this.onClosePress = this.onClosePress.bind(this);
    }

    async onSignOutPress() {
        this.props.onLogout();
        await SqliteService.bootstrap()
        this.props.onResetUserToken();
        AlertUtil.show("Success", "Fiat sign out successfully", )
    }

    async onRestoreWallet(){
        AlertUtil.showYesNo("Warning", 
            "Please save your current wallet seed phrases by clicking on the export seed phrase button before you proceed, as your current seed phrases will be removed.\n\nWould you like to proceed with this action?",
            "Yes", "No", () => {
                AlertUtil.showYesNo("Confirmation", 
                    "Are you sure to proceed restore wallet?",
                    "Yes", "No", async () => {
                        this.props.onLogout();
                        this.props.onResetSelectedNetworkId();
                        this.props.onResetWalletList();
                        await this.props.onResetSeed();
                        this.props.onResetUserToken();
                        NavigationService.reset('Splash');
                    })
            }
        )
    }

    onClosePress(){
        this.setState({showExport: false})
    }

    render() {
        return (
            <AppContainer
                enableToolbar={true}
                toolbarTitle="Profile">
                <ExportWallet 
                    show={this.state.showExport}
                    onClosePress={this.onClosePress}
                />
                <View style={styles.container}>
                    {/* <ProfileItemView
                        containerStyle={{backgroundColor: Colors.gray}}
                        title={'Notification'}
                    />
                    <ProfileItemView
                        // onPress={() => {NavigationService.navigate('Security')}}
                        containerStyle={{backgroundColor: Colors.gray}}
                        title={'Security'}
                    /> */}
                    <ProfileItemView
                        onPress={() => this.setState({showExport: true})}
                        title={'Export Seed Phrase'}
                    />
                    {/* <ProfileItemView
                        // onPress={() => {AlertUtil.showAttention("Coming soon")}}
                        containerStyle={{backgroundColor: Colors.gray}}
                        title={'Settings'}
                    />
                    <ProfileItemView
                        // onPress={() => {AlertUtil.showAttention("Coming soon")}}
                        containerStyle={{backgroundColor: Colors.gray}}
                        title={'Help'}
                    /> */}
                    <ProfileItemView
                        onPress={() => this.onRestoreWallet()}
                        title={'Restore Wallet'}
                    />
                    {/* <ProfileItemView
                        onPress={() => this.onSignOutPress()}
                        title={'Fiat Sign Out'}
                    /> */}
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

const mapStateToProps = store => ({
    getLogoutData: Actions.getLogout(store),
});

const mapDispatchToProps = {
    onLogout: Actions.logout,
    onResetUserToken: Actions.resetUserToken,
    onResetSeed: Actions.resetSeed,
    onResetWalletList: Actions.resetWalletList,
    onResetSelectedNetworkId: Actions.resetSelectedNetworkId,
};

export default connect(
    mapStateToProps,
    mapDispatchToProps,
)(Profile);
