import * as React from 'react';
import { StackActions, CommonActions } from '@react-navigation/native';

export const navigationRef = React.createRef();

function navigate(name, params) {
  return navigationRef.current.navigate(name, params);
}

function reset(routeName, params) {
  return navigationRef.current.resetRoot({
    index: 0,
    routes: [{ name: routeName, params }]
  });
}

function goBack() {
  navigationRef.current.dispatch(
    StackActions.pop(1)
  )
}

function pop(pop) {
  navigationRef.current.dispatch(
    StackActions.pop(pop)
  )
}

function canGoBack() {
  return navigationRef.current.canGoBack();
}

function navigateToTab(tabScreen, params) {
  return navigationRef.current.dispatch(
    StackActions.replace('DashboardTab', {
      screen: tabScreen,
      params
    }))
}

export default {
  navigate,
  reset,
  goBack,
  pop,
  canGoBack,
  navigateToTab,
}