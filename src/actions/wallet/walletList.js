export const NAME = 'WALLET';

export const WALLET_LIST = `${NAME}/WALLET_LIST`;
export const RESET_WALLET_LIST = `${NAME}/RESET_WALLET_LIST`;

export const getWalletList = store => store[NAME].walletList;

export const walletList = data => ({
    type: WALLET_LIST,
    data,
});
export const resetWalletList = () => ({
    type: RESET_WALLET_LIST,
});