import Actions from 'actions';

const getDefaultState = () => ({ data: null });

function selectedNetworkId(state, action) {
    if (typeof state === 'undefined') {
        return getDefaultState();
    }

    switch (action.type) {
        case Actions.SELECTED_NETWORK_ID:
            return {
                data: action.data.selectedNetworkId,
            };
        case Actions.RESET_SELECTED_NETWORK_ID:
            return getDefaultState();
        default:
            return state;
    }
}

export default selectedNetworkId;
