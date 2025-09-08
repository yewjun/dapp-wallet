import Actions from '../../actions';

const getDefaultState = () => ({ isLoading: false, error: null, data: [] });

function fiatWithdraw(state, action) {
    if (typeof state === 'undefined') {
        return getDefaultState();
    }

    switch (action.type) {
        case Actions.FIAT_WITHDRAW:
            return {
                isLoading: true,
                error: null,
                data: [],
            };

        case Actions.FIAT_WITHDRAW_SUCCESS:
            return {
                isLoading: false,
                error: null,
                data: action.data,
            };

        case Actions.FIAT_WITHDRAW_FAIL:
            return {
                isLoading: false,
                error: action.error,
                data: [],
            };
        case Actions.RESET_FIAT_WITHDRAW:
            return getDefaultState();
        default:
            return state;
    }
}

export default fiatWithdraw;