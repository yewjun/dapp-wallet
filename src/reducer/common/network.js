import Actions from 'actions';

const getDefaultState = () => ({
    networkId: null,
});


function network(state, action) {
  if (typeof state === 'undefined') {
    return getDefaultState();
  }

  switch (action.type) {
    case Actions.SET_NETWORK:
      return {
        networkId: action.data
      };
    case Actions.RESET_NETWORK:
        return getDefaultState()
    default:
      return state;
  }
}

export default network;
