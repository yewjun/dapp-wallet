import {combineReducers} from 'redux';

import appLanguage from './appLanguage';
import network from './network';
import addressAccount from './addressAccount';
import fiatCurrency from './fiatCurrency';

export default combineReducers({
    appLanguage,
    network,
    addressAccount,
    fiatCurrency,
});
