import Actions from '../../actions';

const getDefaultState = () => ({ isLoading: false, error: null, data: [] });

function kycSubmit(state, action) {
    if (typeof state === 'undefined') {
        return getDefaultState();
    }

    switch (action.type) {
        case Actions.KYC_SUBMIT:
            return {
                isLoading: true,
                error: null,
                data: [],
            };

        case Actions.KYC_SUBMIT_SUCCESS:
            return {
                isLoading: false,
                error: null,
                data: action.data,
            };

        case Actions.KYC_SUBMIT_FAIL:
            return {
                isLoading: false,
                error: action.error,
                data: [],
            };
        case Actions.RESET_KYC_SUBMIT:
            return getDefaultState();
        default:
            return state;
    }
}

export default kycSubmit;