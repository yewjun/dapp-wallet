import Actions from '../../actions';

const getDefaultState = () => ({ isLoading: false, error: null, data: [] });

function walletBalance(state, action) {
    if (typeof state === 'undefined') {
        return getDefaultState();
    }

    switch (action.type) {
        case Actions.WALLET_BALANCE:
            return {
                isLoading: true,
                error: null,
                data: [],
            };

        case Actions.WALLET_BALANCE_SUCCESS:
            return {
                isLoading: false,
                error: null,
                data: action.data,
            };

        case Actions.WALLET_BALANCE_FAIL:
            return {
                isLoading: false,
                error: action.error,
                data: [],
            };
        case Actions.RESET_WALLET_BALANCE:
            return getDefaultState();
        default:
            return state;
    }
}

export default walletBalance;