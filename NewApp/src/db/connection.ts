// connection.ts
import Database from 'better-sqlite3'

export const db = new Database('./database/database.sqlite')

// Note: Ensure 'better-sqlite3' is installed via npm install better-sqlite3
