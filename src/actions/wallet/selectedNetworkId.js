export const NAME = 'WALLET';

export const SELECTED_NETWORK_ID = `${NAME}/SELECTED_NETWORK_ID`;
export const RESET_SELECTED_NETWORK_ID = `${NAME}/RESET_SELECTED_NETWORK_ID`;

export const getSelectedNetworkId = store => store[NAME].selectedNetworkId;

export const selectedNetworkId = data => ({
    type: SELECTED_NETWORK_ID,
    data,
});
export const resetSelectedNetworkId = () => ({
    type: RESET_SELECTED_NETWORK_ID,
});