export const NAME = 'WALLET';

export const FIAT_WITHDRAW = `${NAME}/FIAT_WITHDRAW`;
export const FIAT_WITHDRAW_SUCCESS = `${NAME}/FIAT_WITHDRAW_SUCCESS`;
export const FIAT_WITHDRAW_FAIL = `${NAME}/FIAT_WITHDRAW_FAIL`;
export const RESET_FIAT_WITHDRAW = `${NAME}/RESET_FIAT_WITHDRAW`;

export const getFiatWithdraw = store => store[NAME].fiatWithdraw;

export const fiatWithdraw = data => ({
    type: FIAT_WITHDRAW,
    data,
});

export const fiatWithdrawSuccess = data => ({
    type: FIAT_WITHDRAW_SUCCESS,
    data,
});

export const fiatWithdrawFail = error => ({
    type: FIAT_WITHDRAW_FAIL,
    error,
});

export const resetFiatWithdraw = () => ({
    type: RESET_FIAT_WITHDRAW,
});
