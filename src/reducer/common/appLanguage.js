import Actions from 'actions';

const getDefaultState = () => ({
    type: 'en',
    messages: setLanguage('en'),
});

const setLanguage = (language) => {
	let messages = {};
	switch (language) {
		case 'zh':
			messages = Object.assign(messages, require('../../assets/language/zh.json'));
			break;
		default:
		case 'en':
      messages = Object.assign(messages, require('../../assets/language/en.json'));
			break;
	}
	return messages;
};


function userLanguage(state, action) {
  if (typeof state === 'undefined') {
    return getDefaultState();
  }

  switch (action.type) {
    case Actions.APP_LANGUAGE:
      return {
        messages: setLanguage(action.data),
      };
    case Actions.RESET_APP_LANGUAGE:
      return getDefaultState();
    default:
      return state;
  }
}

export default userLanguage;
