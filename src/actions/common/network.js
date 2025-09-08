export const NAME = 'COMMON';

export const SET_NETWORK = `${NAME}/SET_NETWORK`;
export const RESET_NETWORK = `${NAME}/RESET_NETWORK`;

export const getNetwork = store => store[NAME].network;

export const setNetwork = data => ({
  type: SET_NETWORK,
  data,
});

export const resetNetwork = () => ({
    type: RESET_NETWORK,
})