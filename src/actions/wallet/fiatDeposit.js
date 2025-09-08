export const NAME = 'WALLET';

export const FIAT_DEPOSIT = `${NAME}/FIAT_DEPOSIT`;
export const FIAT_DEPOSIT_SUCCESS = `${NAME}/FIAT_DEPOSIT_SUCCESS`;
export const FIAT_DEPOSIT_FAIL = `${NAME}/FIAT_DEPOSIT_FAIL`;
export const RESET_FIAT_DEPOSIT = `${NAME}/RESET_FIAT_DEPOSIT`;

export const getFiatDeposit = store => store[NAME].fiatDeposit;

export const fiatDeposit = data => ({
    type: FIAT_DEPOSIT,
    data,
});

export const fiatDepositSuccess = data => ({
    type: FIAT_DEPOSIT_SUCCESS,
    data,
});

export const fiatDepositFail = error => ({
    type: FIAT_DEPOSIT_FAIL,
    error,
});

export const resetFiatDeposit = () => ({
    type: RESET_FIAT_DEPOSIT,
});
