import { Alert } from 'react-native';
// import { getStore } from '../store/configureStore';

function showError(message){
    // let messages = getStore().getState().LANGUAGE.appLanguage.messages;
    // Alert.alert(messages['error'], message)
    Alert.alert("Error", message)
}

function show(title, message){
    Alert.alert(title, message)
}

function showAttention(message){
    Alert.alert("Attention", message)
}

function showYes(title, message, yesText, onPress) {
    Alert.alert(
        title,
        message,
        [
            {
                text: yesText, onPress: onPress
            },
        ],
        { cancelable: false }
    );
}

function showYesNo(title, message, yesText, noText, onPress) {
    Alert.alert(
        title,
        message,
        [
            {
                text: noText,
                style: 'cancel',
            },
            {
                text: yesText, onPress: onPress
            },
        ],
        { cancelable: false }
    );
}

function showServerError(){
    // let messages = getStore().getState().LANGUAGE.appLanguage.messages;
    // Alert.alert(messages['error'], messages['error_occurred'])
}

export default {
    showServerError,
    showError,
    showAttention,
    show,
    showYes,
    showYesNo,
};