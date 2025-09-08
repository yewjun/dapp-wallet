export const NAME = 'COMMON';

export const FIAT_CURRENCY = `${NAME}/FIAT_CURRENCY`;
export const FIAT_CURRENCY_SUCCESS = `${NAME}/FIAT_CURRENCY_SUCCESS`;
export const FIAT_CURRENCY_FAIL = `${NAME}/FIAT_CURRENCY_FAIL`;
export const RESET_FIAT_CURRENCY = `${NAME}/RESET_FIAT_CURRENCY`;

export const getFiatCurrency = store => store[NAME].fiatCurrency;

export const fiatCurrency = data => ({
    type: FIAT_CURRENCY,
    data,
});

export const fiatCurrencySuccess = data => ({
    type: FIAT_CURRENCY_SUCCESS,
    data,
});

export const fiatCurrencyFail = error => ({
    type: FIAT_CURRENCY_FAIL,
    error,
});

export const resetFiatCurrency = () => ({
    type: RESET_FIAT_CURRENCY,
});
