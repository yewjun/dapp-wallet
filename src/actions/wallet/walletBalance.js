export const NAME = 'WALLET';

export const WALLET_BALANCE = `${NAME}/WALLET_BALANCE`;
export const WALLET_BALANCE_SUCCESS = `${NAME}/WALLET_BALANCE_SUCCESS`;
export const WALLET_BALANCE_FAIL = `${NAME}/WALLET_BALANCE_FAIL`;
export const RESET_WALLET_BALANCE = `${NAME}/RESET_WALLET_BALANCE`;

export const getWalletBalance = store => store[NAME].walletBalance;

export const walletBalance = data => ({
    type: WALLET_BALANCE,
    data,
});

export const walletBalanceSuccess = data => ({
    type: WALLET_BALANCE_SUCCESS,
    data,
});

export const walletBalanceFail = error => ({
    type: WALLET_BALANCE_FAIL,
    error,
});

export const resetWalletBalance = () => ({
    type: RESET_WALLET_BALANCE,
});
