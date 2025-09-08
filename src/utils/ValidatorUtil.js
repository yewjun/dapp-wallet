import AlertUtil from './AlertUtil';

// function isEmailValid(email, messagesProps){
//     let isValid = true;

//     if(!email){
//       AlertUtil.show(messagesProps['attention'], messagesProps['please_enter_your_email']);
//       isValid = false;
//     } else if(!Utils.validateEmailFormat(email)){
//       AlertUtil.show(messagesProps['attention'], messagesProps['invalid_email']);
//       isValid = false;
//     }
//     return isValid;
// }

function validateEmailFormat(email){
    const emailReg = /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/;
    return emailReg.test(email) === true;
}

function validatePasswordFormat(password){
    const passReg = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[-@#!$%^&*()_+|~=`{}\[\]:";'<>?,.\/\\])[a-zA-Z\d-@#!$%^&*()_+|~=`{}\[\]:";'<>?,.\/\\]{8,}$/;
    return passReg.test(password) === true;
}

function validateUsernameFormat(username){
    const usernameReg = /^[a-z1-5]{12}$/;
    return usernameReg.test(username) === true;
}

export default {
    // isEmailValid,
    validateEmailFormat,
    validatePasswordFormat,
    validateUsernameFormat,
}