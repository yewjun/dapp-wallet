import Actions from '../../actions';

const getDefaultState = () => ({ isLoading: false, error: null, data: [] });

function fiatDeposit(state, action) {
    if (typeof state === 'undefined') {
        return getDefaultState();
    }

    switch (action.type) {
        case Actions.FIAT_DEPOSIT:
            return {
                isLoading: true,
                error: null,
                data: [],
            };

        case Actions.FIAT_DEPOSIT_SUCCESS:
            return {
                isLoading: false,
                error: null,
                data: action.data,
            };

        case Actions.FIAT_DEPOSIT_FAIL:
            return {
                isLoading: false,
                error: action.error,
                data: [],
            };
        case Actions.RESET_FIAT_DEPOSIT:
            return getDefaultState();
        default:
            return state;
    }
}

export default fiatDeposit;