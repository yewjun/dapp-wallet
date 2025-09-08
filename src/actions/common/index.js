import * as appLanguage from './appLanguage';
import * as network from './network';
import * as addressAccount from './addressAccount';
import * as fiatCurrency from './fiatCurrency';

export default {
  ...appLanguage,
  ...network,
  ...addressAccount,
  ...fiatCurrency,
};
