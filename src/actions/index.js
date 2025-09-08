import common from './common';
import exchange from './exchange';
import auth from './auth';
import profile from './profile';
import wallet from './wallet';

export default {
    ...common,
    ...exchange,
    ...auth,
    ...profile,
    ...wallet,
};
