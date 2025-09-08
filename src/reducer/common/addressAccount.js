import Actions from 'actions';

const getDefaultState = () => ({
});


function addressAccount(state, action) {
  if (typeof state === 'undefined') {
    return getDefaultState();
  }

  switch (action.type) {
    case Actions.SET_ADDRESS_ACCOUNT:
      return {
        [action.coinId]: action.account
      };
    case Actions.RESET_ADDRESS_ACCOUNT:
        return getDefaultState()
    default:
      return state;
  }
}

export default addressAccount;
