// Local PostgreSQL for development, no installation or Docker needed: `npm run db`.
// Data is kept in ~/.eventhub-devdb between runs (an ASCII path: PostgreSQL's initdb fails on
// folders with non-Latin names such as Документы). Stop with Ctrl+C.
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import EmbeddedPostgres from 'embedded-postgres'

const dir = process.env.DEV_DB_DIR || path.join(os.homedir(), '.eventhub-devdb')
const firstRun = !fs.existsSync(path.join(dir, 'PG_VERSION'))

const pg = new EmbeddedPostgres({
  databaseDir: dir,
  user: 'eventhub',
  password: 'eventhub',
  port: 55432,
  persistent: true,
  initdbFlags: ['--encoding=UTF8', '--locale=C'],
})

if (firstRun) await pg.initialise()
await pg.start()
if (firstRun) await pg.createDatabase('eventhub')
console.log('PostgreSQL ready: postgres://eventhub:eventhub@localhost:55432/eventhub')

const stop = async () => {
  await pg.stop()
  process.exit(0)
}
process.on('SIGINT', stop)
process.on('SIGTERM', stop)
setInterval(() => {}, 1 << 30)
