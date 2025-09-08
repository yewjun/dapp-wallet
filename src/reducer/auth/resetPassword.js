import Actions from '../../actions';

const getDefaultState = () => ({ isLoading: false, error: null, data: [] });

function resetPassword(state, action) {
    if (typeof state === 'undefined') {
        return getDefaultState();
    }

    switch (action.type) {
        case Actions.RESET_PASSWORD:
            return {
                isLoading: true,
                error: null,
                data: [],
            };

        case Actions.RESET_PASSWORD_SUCCESS:
            return {
                isLoading: false,
                error: null,
                data: action.data,
            };

        case Actions.RESET_PASSWORD_FAIL:
            return {
                isLoading: false,
                error: action.error,
                data: [],
            };
        case Actions.RESET_RESET_PASSWORD:
            return getDefaultState();
        default:
            return state;
    }
}

export default resetPassword;