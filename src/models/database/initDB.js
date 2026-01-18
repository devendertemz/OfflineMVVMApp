import db from './db';
import { LogNormalDarkGreen, LogErrorInRed } from '../../utils/Logs';

export const initDB = onReady => {
  db.transaction(tx => {
    
    tx.executeSql(
      `CREATE TABLE IF NOT EXISTS posts (
        id INTEGER PRIMARY KEY,
        userId INTEGER,
        title TEXT,
        body TEXT,
        syncStatus TEXT
      );`,
      [],
      () => {
        LogNormalDarkGreen('DB', 'Posts table ready');
        if (onReady) onReady(); // ✅ notify ready
      },
      (_, error) => {
        LogErrorInRed('DB', error.message);
        return false;
      }
    );
  });
};
