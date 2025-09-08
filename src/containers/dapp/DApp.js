import React, { Component, setState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    TextInput
} from 'react-native';

import AppContainer from '../../components/common/AppContainer';
import Colors from '../../constants/Colors';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faSearch } from '@fortawesome/free-solid-svg-icons';
import { FlatList } from 'react-native-gesture-handler';
import { NETWORK } from '../../data/Network.js';
import Styles from '../../constants/Styles';



const DROP_DOWN_NETWORK = require('../../assets/button/dropDownNetwork.png');



class DApp extends Component {

    constructor(props) {
        super(props);

        this.state = {
            selectedValue: '',
            search: ''
        }
    }

    updateSearch = (search) => {
        this.setState({ search });
    };

    _renderItem = ({ item, index }) => {

        return (
            <View style={{ borderBottomColor: Colors.white50, borderBottomWidth: 1, marginVertical: 2 }}>
                <Text
                    style={styles.networkText}>{item.network}</Text>
            </View>
        )

    }

    render() {

        return (
            <AppContainer
                enableToolbar={true}
                enableHeader={true}
                toolbarTitle={"DApp"}
            >
                <View style={{ margin: Styles.h10 }}>
                    {/* <DropDownPicker
                        items={[
                            'https://mathdapp.store/',
                            'https://mathdapp.store/',
                            'https://mathdapp.store/',
                        ]}
                        defaultIndex={0}
                        containerStyle={{ height: 40, margin: 10, borderRadius: 10 }}
                        onChangeItem={item => this.setState({
                            itemm: item.value
                        })}
                        searchable={true}
                        placeholder="Change Network"
                        placeholderStyle={{ padding: 10 }}
                        arrowStyle={{ marginRight: 10 }}

                    /> */}

                    {/* <ModalSelector
                        data={NETWORK}
                        initValue="Change Network"
                        supportedOrientations={['landscape']}
                        accessible={true}
                        scrollViewAccessibilityLabel={'Scrollable options'}
                        cancelButtonAccessibilityLabel={'Cancel Button'}
                        onChange={(option) => { this.setState({ selectedValue: option.network }) }}
                        optionTextStyle={{ color: Colors.black, fontSize: 20 }}>

                        <View style={styles.sectionStyle}>
                            <TextInput
                                style={{ flex: 1, padding: 8 }}
                                placeholder="Change Network"
                                value={this.state.selectedValue}
                            />
                            <Image
                                source={DROP_DOWN_NETWORK}
                                style={styles.imageStyle}
                            />
                        </View>

                    </ModalSelector> */}
                    <View style={styles.sectionStyle}>
                            <TextInput
                                editable={false}
                                style={{ flex: 1, padding: Styles.w8 }}
                                placeholder="Change Network"
                                value={this.state.selectedValue}
                            />
                            <Image
                                source={DROP_DOWN_NETWORK}
                                style={styles.imageStyle}
                            />
                        </View>

                    <View style={styles.sectionStyle}>
                        <TextInput
                            editable={false}
                            style={{ flex: 1, padding: Styles.w8 }}
                            placeholder="Search for DApp / enter DApp url"
                            value={this.state.search}
                            onChangeText={this.updateSearch}
                        />
                        <FontAwesomeIcon icon={faSearch} style={styles.icon} />
                    </View>


                    <View style={styles.networkContainer}>
                        <FlatList
                            renderItem={this._renderItem}
                            data={NETWORK}
                            keyExtractor={(item, index) => `${item}${index}`.toString()}
                        />
                        <TouchableOpacity>
                            <Text style={{ paddingTop: Styles.w20, color: Colors.white }}>Clear History</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={{position: 'absolute', backgroundColor: Colors.black60, width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center'}}>
                    <Text style={{color: Colors.white, fontSize: Styles.fs16}}>Coming Soon</Text>
                </View>

            </AppContainer>
        )
    }
}



const styles = StyleSheet.create({

    container: {
        flex: 1,
        justifyContent: 'space-between'
    },

    networkContainer: {
        backgroundColor: Colors.primary,
        marginHorizontal: Styles.w10,
        marginVertical: Styles.h10,
        padding: Styles.w20,
        borderRadius: 10,

    },

    networkText: {
        color: Colors.white50,
        // borderBottomWidth: 1,
        // borderBottomColor: Colors.white50,
        paddingBottom: Styles.h6,
        fontSize: Styles.fs18

    },

    sectionStyle: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderWidth: 0.6,
        borderColor: '#000',
        borderRadius: 6,
        marginVertical: Styles.w10,
    },

    imageStyle: {
        padding: Styles.w10,
        margin: Styles.w10,
        height: Styles.h30,
        width: Styles.h36,
        resizeMode: 'stretch',
        alignItems: 'center',
    },

    input: {
        borderRadius: 10,
        borderWidth: 1,
        borderColor: Colors.white
    },

    icon: {
        marginHorizontal: Styles.w10,
    }
})

export default DApp;