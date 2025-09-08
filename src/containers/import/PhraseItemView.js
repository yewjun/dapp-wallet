import React from 'react';
import {
    View,
    Text,
    TextInput,
    StyleSheet,
} from 'react-native';
import Colors from '../../constants/Colors';
import Styles from '../../constants/Styles';

export default class PhraseItemView extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            input: '',
            isFocused: false,
        }
    }

    onChangeText = (input) => {
        input = input.trim();
        this.setState({input}, () => {
            this.props.handleChange(input);
        })
    }

    render() {
        const { index, item } = this.props;
        const { isFocused } = this.state;
        let borderBottomColor = isFocused ? Colors.white40 : Colors.white10;
        let color = isFocused ? Colors.white : Colors.white50;
        return (
            <View style={[styles.container, { flexDirection: 'row', borderBottomColor }]}>
                <View style={styles.countContainer}>
                    <Text style={styles.count}>{index + 1}</Text>
                </View>
                <TextInput
                    onChangeText={this.onChangeText}
                    onFocus={() => { this.setState({ isFocused: true }) }}
                    onBlur={() => { this.setState({ isFocused: false }) }}
                    style={[styles.phrase, { textAlign: 'center', flex: 1, color, padding: 0}]}
                    value={this.state.input}
                    autoCapitalize='none'
                />
            </View>
        )
    }
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        borderBottomWidth: 2,
        margin: Styles.w8,
        paddingVertical: Styles.w6,
    },
    countContainer: {
        backgroundColor: Colors.white20, 
        borderRadius: 120, 
        width: Styles.w20, 
        height: Styles.w20, 
        alignItems: 'center', 
        justifyContent: 'center',
    },
    count:{
        fontSize: Styles.fs12, 
        color: Colors.white,
    },
    phrase: {
        color: Colors.white,
        fontSize: Styles.fs16,
    },
})