import { all, fork } from 'redux-saga/effects';
import loginRegister from './loginRegister';
import activateAccount from './activateAccount';
import resetPassword from './resetPassword';
import logout from './logout';
import kycStatus from './kycStatus';
import kycSubmit from './kycSubmit';

export default function* auth() {
    yield all([
        fork(loginRegister),
        fork(activateAccount),
        fork(resetPassword),
        fork(logout),
        fork(kycStatus),
        fork(kycSubmit),
    ])
}