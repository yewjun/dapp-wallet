export const NAME = 'AUTH';

export const KYC_SUBMIT = `${NAME}/KYC_SUBMIT`;
export const KYC_SUBMIT_SUCCESS = `${NAME}/KYC_SUBMIT_SUCCESS`;
export const KYC_SUBMIT_FAIL = `${NAME}/KYC_SUBMIT_FAIL`;
export const RESET_KYC_SUBMIT = `${NAME}/RESET_KYC_SUBMIT`;

export const getKycSubmit = store => store[NAME].kycSubmit;

export const kycSubmit = data => ({
    type: KYC_SUBMIT,
    data,
});

export const kycSubmitSuccess = data => ({
    type: KYC_SUBMIT_SUCCESS,
    data,
});

export const kycSubmitFail = error => ({
    type: KYC_SUBMIT_FAIL,
    error,
});

export const resetKycSubmit = () => ({
    type: RESET_KYC_SUBMIT,
});
