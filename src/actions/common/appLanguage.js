export const NAME = 'COMMON';

export const APP_LANGUAGE = `${NAME}/APP_LANGUAGE`;
export const RESET_APP_LANGUAGE = `${NAME}/RESET_APP_LANGUAGE`;

export const getAppLanguage = store => store[NAME].appLanguage;

export const appLanguage = data => ({
  type: APP_LANGUAGE,
  data,
});
export const resetAppLanguage = () => ({
  type: RESET_APP_LANGUAGE,
});