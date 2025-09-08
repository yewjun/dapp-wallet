export const NAME = 'COMMON';

export const SET_ADDRESS_ACCOUNT = `${NAME}/SET_ADDRESS_ACCOUNT`;
export const RESET_ADDRESS_ACCOUNT = `${NAME}/RESET_ADDRESS_ACCOUNT`;

export const getAddressAccount = store => store[NAME].addressAccount;

export const setAddressAccount = data => ({
  type: SET_ADDRESS_ACCOUNT,
  data,
});

export const resetAddressAccount = () => ({
    type: RESET_ADDRESS_ACCOUNT,
})