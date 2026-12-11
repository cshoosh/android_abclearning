import * as SQLite from 'expo-sqlite';
import type { MetricsStorage } from '../services/metrics/controller';
let db: SQLite.SQLiteDatabase | undefined;
function database() {
  if (!db) {
    db = SQLite.openDatabaseSync('abc-aggregate-metrics.db');
    db.execSync('CREATE TABLE IF NOT EXISTS counters (id INTEGER PRIMARY KEY, payload TEXT NOT NULL)');
  }
  return db;
}
export const aggregateMetricsStorage: MetricsStorage = {
  read() {
    const row = database().getFirstSync<{ payload: string }>('SELECT payload FROM counters WHERE id=1');
    return row ? JSON.parse(row.payload) : null;
  },
  write(value) {
    database().runSync('INSERT OR REPLACE INTO counters(id,payload) VALUES(1,?)', JSON.stringify(value));
  },
};
