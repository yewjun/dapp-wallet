import { combineReducers } from 'redux';

import loginRegister from './loginRegister';
import activateAccount from './activateAccount';
import resetPassword from './resetPassword';
import logout from './logout';
import kycStatus from './kycStatus';
import kycSubmit from './kycSubmit';
import seed from './seed';

export default combineReducers({
    loginRegister,
    activateAccount,
    resetPassword,
    logout,
    kycStatus,
    kycSubmit,
    seed
});