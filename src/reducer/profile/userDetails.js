import Actions from '../../actions';

const getDefaultState = () => ({ isLoading: false, error: null, data: [] });

function userDetails(state, action) {
    if (typeof state === 'undefined') {
        return getDefaultState();
    }

    switch (action.type) {
        case Actions.USER_DETAILS:
            return {
                isLoading: true,
                error: null,
                data: [],
            };

        case Actions.USER_DETAILS_SUCCESS:
            return {
                isLoading: false,
                error: null,
                data: action.data,
            };

        case Actions.USER_DETAILS_FAIL:
            return {
                isLoading: false,
                error: action.error,
                data: [],
            };
        case Actions.RESET_USER_DETAILS:
            return getDefaultState();
        default:
            return state;
    }
}

export default userDetails;