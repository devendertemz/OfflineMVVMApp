//#region import
import { Alert } from 'react-native';
//#endregion

//#region alert - common
export const showMsgAlert = (msg, title = 'Message') => {
  Alert.alert(title, msg + '', [{ text: 'OK' }]);
};

//#endregion
