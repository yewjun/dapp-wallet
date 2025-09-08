import * as loginRegister from './loginRegister';
import * as activateAccount from './activateAccount';
import * as resetPassword from './resetPassword';
import * as logout from './logout';
import * as kycStatus from './kycStatus';
import * as kycSubmit from './kycSubmit';
import * as seed from './seed';

export default {
    ...loginRegister,
    ...activateAccount,
    ...resetPassword,
    ...logout,
    ...kycStatus,
    ...kycSubmit,
    ...seed,
}