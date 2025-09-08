import { reducer as formReducer } from 'redux-form';
import common from './common';
import exchange from './exchange';
import auth from './auth';
import profile from './profile';
import wallet from './wallet';

export default {
  form: formReducer,
  COMMON: common,
  EXCHANGE: exchange,
  AUTH: auth,
  PROFILE: profile,
  WALLET: wallet,
};
