import SQLite from 'react-native-sqlite-storage';
import { LogNormalDarkGreen, LogErrorInRed } from '../../utils/Logs';

const db = SQLite.openDatabase(
  {
    name: 'posts.db',
    location: 'default',
  },
  () => LogNormalDarkGreen('DB', 'Database opened'),
  error => LogErrorInRed('DB', error.message)
);

export default db;
