import Actions from '../../actions';

const getDefaultState = () => ({ isLoading: false, error: null, data: null });

function loginRegister(state, action) {
    if (typeof state === 'undefined') {
        return getDefaultState();
    }

    switch (action.type) {
        case Actions.LOGIN_REGISTER:
            return {
                isLoading: true,
                error: null,
                data: null,
            };

        case Actions.LOGIN_REGISTER_SUCCESS:
            return {
                isLoading: false,
                error: null,
                data: action.data,
            };

        case Actions.LOGIN_REGISTER_FAIL:
            return {
                isLoading: false,
                error: action.error,
                data: null,
            };
        case Actions.RESET_LOGIN_REGISTER:
            return getDefaultState();
        default:
            return state;
    }
}

export default loginRegister;