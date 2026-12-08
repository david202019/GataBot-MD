process.env['NODE_TLS_REJECT_UNAUTHORIZED'] = '1'
import './config.js'
import './plugins/_content.js'
import { createRequire } from 'module'
import path, {join} from 'path'
import { fileURLToPath, pathToFileURL } from 'url'
import { platform } from 'process'
import * as ws from 'ws'
import fs, {
watchFile,
unwatchFile,
writeFileSync,
readdirSync,
statSync,
unlinkSync,
existsSync,
readFileSync,
copyFileSync,
watch,
rmSync,
mkdirSync,
rename
} from 'fs'
import * as fsPromises from 'fs/promises'
import { readdir, stat, unlink } from 'fs/promises'
import yargs from 'yargs'
import { spawn } from 'child_process'
import lodash from 'lodash'
import chalk from 'chalk'
import syntaxerror from 'syntax-error'
import { format } from 'util'
import pino from 'pino'
import Pino from 'pino'
import { Boom } from '@hapi/boom'
import os from 'os'
import { makeWASocket, protoType, serialize } from './lib/simple.js'
import { JSONFile, Low } from 'lowdb'
import PQueue from 'p-queue'
import Datastore from '@seald-io/nedb'
import store from './lib/store.js'
import readline from 'readline'
import NodeCache from 'node-cache'
import { gataJadiBot } from './plugins/jadibot-serbot.js'
import pkg from 'google-libphonenumber'
const {PhoneNumberUtil} = pkg
const phoneUtil = PhoneNumberUtil.getInstance()
const {
makeInMemoryStore,
DisconnectReason,
useMultiFileAuthState,
MessageRetryMap,
fetchLatestWaWebVersion,
fetchLatestBaileysVersion,
makeCacheableSignalKeyStore,
jidNormalizedUser
} = await import('@whiskeysockets/baileys')
const {CONNECTING} = ws
const {chain} = lodash
const PORT = process.env.PORT || process.env.SERVER_PORT || 3000

async function flushLogs() {
await Promise.resolve()
await new Promise((r) => setTimeout(r, 0))
}
async function logCritical(msg) {
process.stdout.write(String(msg) + '\n')
await flushLogs()
}
async function logInfo(msg) {
console.log(msg)
await flushLogs()
}
async function logWarn(msg) {
console.warn(msg)
await flushLogs()
}
async function logError(msg) {
console.error(msg)
await flushLogs()
}

if (typeof global.atob !== 'function') {
global.atob = (b64) => Buffer.from(b64, 'base64').toString('binary')
}

protoType()
serialize()

global.__filename = function filename(pathURL = import.meta.url, rmPrefix = platform !== 'win32') {
return rmPrefix ? (/file:\/\/\//.test(pathURL) ? fileURLToPath(pathURL) : pathURL) : pathToFileURL(pathURL).toString()
}
global.__dirname = function dirname(pathURL) {
return path.dirname(global.__filename(pathURL, true))
}
global.__require = function require(dir = import.meta.url) {
return createRequire(dir)
}

global.timestamp = {start: new Date()}
const __dirname = global.__dirname(import.meta.url)
global.opts = new Object(yargs(process.argv.slice(2)).exitProcess(false).parse())

const dbPath = path.join(__dirname, 'database')
if (!fs.existsSync(dbPath)) fs.mkdirSync(dbPath)

const collections = {
users: new Datastore({
filename: path.join(dbPath, 'users.db'),
autoload: true
}),
chats: new Datastore({
filename: path.join(dbPath, 'chats.db'),
autoload: true
}),
settings: new Datastore({
filename: path.join(dbPath, 'settings.db'),
autoload: true
}),
msgs: new Datastore({
filename: path.join(dbPath, 'msgs.db'),
autoload: true
}),
sticker: new Datastore({
filename: path.join(dbPath, 'sticker.db'),
autoload: true
}),
stats: new Datastore({
filename: path.join(dbPath, 'stats.db'),
autoload: true
})
}
Object.values(collections).forEach((db) => {
db.setAutocompactionInterval(300000)
})

global.db = {
data: {
users: {},
chats: {},
settings: {},
msgs: {},
sticker: {},
stats: {}
}
}

function sanitizeId(id) {
return id.replace(/\./g, '_')
}
function unsanitizeId(id) {
return id.replace(/_/g, '.')
}
function sanitizeObject(obj) {
const sanitized = {}
for (const [key, value] of Object.entries(obj)) {
const sanitizedKey = key.replace(/\./g, '_')
sanitized[sanitizedKey] = typeof value === 'object' && value !== null ? sanitizeObject(value) : value
}
return sanitized
}
function unsanitizeObject(obj) {
const unsanitized = {}
for (const [key, value] of Object.entries(obj)) {
const unsanitizedKey = key.replace(/_/g, '.')
unsanitized[unsanitizedKey] = typeof value === 'object' && value !== null ? unsanitizeObject(value) : value
}
return unsanitized
}

global.db.readData = async function (category, id) {
  const memKey = id
  const diskKey = sanitizeId(id)
  if (!global.db.data[category][memKey]) {
    const data = await new Promise((resolve, reject) => {
      collections[category].findOne({ _id: diskKey }, (err, doc) => {
        if (err) return reject(err)
        resolve(doc ? unsanitizeObject(doc.data) : {})
      })
    })
    global.db.data[category][memKey] = data
  }
  return global.db.data[category][memKey]
}

global.db.writeData = async function (category, id, data) {
  const memKey = id
  const diskKey = sanitizeId(id)
  global.db.data[category][memKey] = {
    ...global.db.data[category][memKey],
    ...data // en memoria sin sanitizar
  }
  await new Promise((resolve, reject) => {
    collections[category].update(
      { _id: diskKey },
      { $set: { data: sanitizeObject(global.db.data[category][memKey]) } },
      { upsert: true },
      (err) => (err ? reject(err) : resolve())
    )
  })
}

global.db.loadDatabase = async function () {
const loadPromises = Object.keys(collections).map(async (category) => {
const docs = await new Promise((resolve, reject) => {
collections[category].find({}, (err, docs) => {
if (err) return reject(err)
resolve(docs)
})
})
const seenIds = new Set()
for (const doc of docs) {
const originalId = unsanitizeId(doc._id)
if (seenIds.has(originalId)) {
await new Promise((resolve, reject) => {
collections[category].remove({_id: doc._id}, {}, (err) => {
if (err) return reject(err)
resolve()
})
})
} else {
seenIds.add(originalId)
if (category === 'users' && (originalId.includes('@newsletter') || originalId.includes('lid'))) continue
if (category === 'chats' && originalId.includes('@newsletter')) continue
global.db.data[category][originalId] = unsanitizeObject(doc.data)
}
}
})
await Promise.all(loadPromises)
}

global.db.save = async function () {
const savePromises = []
for (const category of Object.keys(global.db.data)) {
for (const [id, data] of Object.entries(global.db.data[category])) {
if (Object.keys(data).length > 0) {
if (category === 'users' && (id.includes('@newsletter') || id.includes('lid'))) continue
if (category === 'chats' && id.includes('@newsletter')) continue
savePromises.push(
new Promise((resolve, reject) => {
collections[category].update({_id: sanitizeId(id)}, {$set: {data: sanitizeObject(data)}}, {upsert: true}, (err) => {
if (err) return reject(err)
resolve()
})
})
)
}
}
}
await Promise.all(savePromises)
}

global.db
.loadDatabase()
.then(() => {
console.log('Base de datos lista')
})
.catch((err) => {
console.error('Error cargando base de datos:', err)
})

async function gracefulShutdown() {
await global.db.save()
console.log('Guardando base de datos antes de cerrar...')
process.exit(0)
}
process.on('SIGINT', gracefulShutdown)
process.on('SIGTERM', gracefulShutdown)

global.creds = 'creds.json'
global.authFile = 'GataBotSession'
global.authFileJB = 'GataJadiBot'
global.rutaBot = join(__dirname, global.authFile)
global.rutaJadiBot = join(__dirname, global.authFileJB)
const respaldoDir = join(__dirname, 'BackupSession')
const credsFile = join(global.rutaBot, global.creds)
const backupFile = join(respaldoDir, global.creds)

if (!fs.existsSync(global.rutaJadiBot)) fs.mkdirSync(global.rutaJadiBot)
if (!fs.existsSync(respaldoDir)) fs.mkdirSync(respaldoDir)

const {state, saveState, saveCreds} = await useMultiFileAuthState(global.authFile)
const msgRetryCounterMap = new Map()
const msgRetryCounterCache = new NodeCache({stdTTL: 0, checkperiod: 0})
const userDevicesCache = new NodeCache({stdTTL: 0, checkperiod: 0})
// WhatsApp Web version (405 fix, Dec 2026): WhatsApp rejects old WA Web
// builds with 405 before any QR / pairing code can appear. The old code
// fetched a version and then never used it, while connectionOptions pinned
// [2, 3000, 1033959288] from 2024. Resolve the version live, and NEVER
// silently fall back to a stale bundled version: the fetch helpers never
// throw, they return the bundled version with isLatest:false on failure.
// Pinned fallback below is Baileys' bundled version verified 2026-12-07
// from WhiskeySockets/Baileys master (src/Defaults/baileys-version.json):
// [2, 3000, 1057620564] — newer than 2.3000.1056616254, which WhatsApp
// accepted on 2026-12-01, and newer than 2.3000.1043857760, which
// WhatsApp has rejected with 405 since 2026-11-30.
const FALLBACK_WA_VERSION = [2, 3000, 1057620564]
let version = FALLBACK_WA_VERSION
try {
const waWeb = await fetchLatestWaWebVersion()
console.log('[WA version] fetchLatestWaWebVersion:', waWeb?.version, 'isLatest:', waWeb?.isLatest)
if (waWeb?.isLatest && Array.isArray(waWeb.version)) {
version = waWeb.version
} else {
const baileysVer = await fetchLatestBaileysVersion()
console.log('[WA version] fetchLatestBaileysVersion:', baileysVer?.version, 'isLatest:', baileysVer?.isLatest)
if (baileysVer?.isLatest && Array.isArray(baileysVer.version)) {
version = baileysVer.version
} else {
console.log('[WA version] live fetch failed, using pinned fallback:', FALLBACK_WA_VERSION)
}
}
} catch (e) {
console.log('[WA version] fetch failed, using pinned fallback:', FALLBACK_WA_VERSION, e?.message || e)
}
console.log('[WA version] using:', version)
let phoneNumber = global.botNumberCode
const methodCodeQR = process.argv.includes('qr')
const methodCode = !!phoneNumber || process.argv.includes('code')
const MethodMobile = process.argv.includes('mobile')
let rl = readline.createInterface({
input: process.stdin,
output: process.stdout,
terminal: true
})

const question = (texto) => {
rl.clearLine(rl.input, 0)
return new Promise((resolver) => {
rl.question(texto, (respuesta) => {
rl.clearLine(rl.input, 0)
resolver(respuesta.trim())
})
})
}

let opcion
if (methodCodeQR) opcion = '1'
if (!methodCodeQR && !methodCode && !fs.existsSync(`./${global.authFile}/creds.json`)) {
do {
let lineM = '⋯ ⋯ ⋯ ⋯ ⋯ ⋯ ⋯ ⋯ ⋯ ⋯ ⋯ 》'
opcion = await question(
`╭${lineM}  \n┊ ${chalk.blueBright('╭┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅')}\n┊ ${chalk.blueBright('┊')} ${chalk.blue.bgBlue.bold.cyan(mid.methodCode1)}\n┊ ${chalk.blueBright('╰┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅')}   \n┊ ${chalk.blueBright('╭┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅')}     \n┊ ${chalk.blueBright('┊')} ${chalk.green.bgMagenta.bold.yellow(mid.methodCode2)}\n┊ ${chalk.blueBright('┊')} ${chalk.bold.redBright(`⇢  ${mid.methodCode3} 1:`)} ${chalk.greenBright(mid.methodCode4)}\n┊ ${chalk.blueBright('┊')} ${chalk.bold.redBright(`⇢  ${mid.methodCode3} 2:`)} ${chalk.greenBright(mid.methodCode5)}\n┊ ${chalk.blueBright('╰┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅')}\n┊ ${chalk.blueBright('╭┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅')}     \n┊ ${chalk.blueBright('┊')} ${chalk.italic.magenta(mid.methodCode6)}\n┊ ${chalk.blueBright('┊')} ${chalk.italic.magenta(mid.methodCode7)}\n┊ ${chalk.blueBright('╰┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅')} \n┊ ${chalk.blueBright('╭┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅')}    \n┊ ${chalk.blueBright('┊')} ${chalk.red.bgRed.bold.green(mid.methodCode8)}\n┊ ${chalk.blueBright('┊')} ${chalk.italic.cyan(mid.methodCode9)}\n┊ ${chalk.blueBright('┊')} ${chalk.italic.cyan(mid.methodCode10)}\n┊ ${chalk.blueBright('┊')} ${chalk.bold.yellow(`npm run qr ${chalk.italic.magenta(`(${mid.methodCode12})`)}`)}\n┊ ${chalk.blueBright('┊')} ${chalk.bold.yellow(`npm run code ${chalk.italic.magenta(`(${mid.methodCode13})`)}`)}\n┊ ${chalk.blueBright('┊')} ${chalk.bold.yellow(`npm start ${chalk.italic.magenta(`(${mid.methodCode14})`)}`)}\n┊ ${chalk.blueBright('╰┅┅┅┅┅┅┅┅┅┅┅┅┅┅┅')} \n╰${lineM}\n${chalk.bold.magentaBright('---> ')}`
)
if (!/^[1-2]$/.test(opcion)) console.log(chalk.bold.redBright(mid.methodCode11(chalk)))
} while ((opcion !== '1' && opcion !== '2') || fs.existsSync(`./${global.authFile}/creds.json`))
}

const filterStrings = [
'Q2xvc2luZyBzdGFsZSBvcGVu', // "Closing stable open"
'Q2xvc2luZyBvcGVuIHNlc3Npb24=', // "Closing open session"
'RmFpbGVkIHRvIGRlY3J5cHQ=', // "Failed to decrypt"
'U2Vzc2lvbiBlcnJvcg==', // "Session error"
'RXJyb3I6IEJhZCBNQUM=', // "Error: Bad MAC"
'RGVjcnlwdGVkIG1lc3NhZ2U=' // "Decrypted message"
]

function redefineConsoleMethod(methodName, filterStrings) {
const originalConsoleMethod = console[methodName]
console[methodName] = function () {
const message = arguments[0]
if (typeof message === 'string' && filterStrings.some((filterString) => message.includes(atob(filterString)))) {
return
}
return originalConsoleMethod.apply(console, arguments)
}
}
;['log', 'warn', 'error'].forEach((methodName) => redefineConsoleMethod(methodName, filterStrings))

const connectionOptions = {
logger: pino({level: 'silent'}),
printQRInTerminal: opcion == '1' ? true : methodCodeQR ? true : false,
mobile: MethodMobile,
browser: opcion == '1' ? ['Lbodiza/bot', 'Edge', '20.0.04'] : methodCodeQR ? ['Lbodiza/bot', 'Edge', '20.0.04'] : ['Ubuntu', 'Chrome', '20.0.04'],
auth: {
creds: state.creds,
keys: makeCacheableSignalKeyStore(state.keys, Pino({level: 'fatal'}).child({level: 'fatal'}))
},
markOnlineOnConnect: false,
generateHighQualityLinkPreview: true,
syncFullHistory: false,
getMessage: async (key) => {
try {
let jid = jidNormalizedUser(key.remoteJid)
let msg = await store.loadMessage(jid, key.id)
return msg?.message || ''
} catch (error) {
return ''
}
},
msgRetryCounterCache: msgRetryCounterCache || new Map(),
userDevicesCache: userDevicesCache || new Map(),
defaultQueryTimeoutMs: undefined,
cachedGroupMetadata: (jid) => global.conn?.chats?.[jid] ?? {},
version,
keepAliveIntervalMs: 55000,
maxIdleTimeMs: 60000
}

global.conn = makeWASocket(connectionOptions)

// Pairing-code linking is handled by requestPairingCodeForBot() below,
// triggered from connectionUpdate on the `qr` event (Baileys 7.1.1).
// The old one-shot 2s setTimeout is removed: it only ran in the `else`
// branch when no phone number was preset, so with global.botNumberCode
// set it never requested a code at all, and it never retried after
// reloadHandler recreated the socket.
if (!fs.existsSync(`./${global.authFile}/creds.json`) && (opcion === '2' || methodCode)) opcion = '2'

conn.isInit = false
conn.well = false

if (!opts['test']) {
if (global.db)
setInterval(async () => {
if (global.db.data) await global.db.save()
if (opts['autocleartmp'] && (global.support || {}).find) {
}
}, 30 * 1000)
}

if (opts['server']) (await import('./server.js')).default(global.conn, PORT)

const backupCreds = async () => {
if (!fs.existsSync(credsFile)) {
console.log(await tr('[⚠] No se encontró el archivo creds.json para respaldar.'))
return
}
const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
const newBackup = join(respaldoDir, `creds-${timestamp}.json`)
fs.copyFileSync(credsFile, newBackup)
console.log(`[✅] Respaldo creado: ${newBackup}`)
const backups = fs
.readdirSync(respaldoDir)
.filter((file) => file.startsWith('creds-') && file.endsWith('.json'))
.sort((a, b) => fs.statSync(join(respaldoDir, a)).mtimeMs - fs.statSync(join(respaldoDir, b)).mtimeMs)
while (backups.length > 3) {
const oldest = backups.shift()
fs.unlinkSync(join(respaldoDir, oldest))
console.log(`[🗑️] Respaldo antiguo eliminado: ${oldest}`)
}
}

const restoreCreds = async () => {
const backups = fs
.readdirSync(respaldoDir)
.filter((file) => file.startsWith('creds-') && file.endsWith('.json'))
.sort((a, b) => fs.statSync(join(respaldoDir, b)).mtimeMs - fs.statSync(join(respaldoDir, a)).mtimeMs)
if (backups.length === 0) {
console.log('[⚠] No hay respaldos disponibles para restaurar.')
return
}
const latestBackup = join(respaldoDir, backups[0])
fs.copyFileSync(latestBackup, credsFile)
console.log(`[✅] Restaurado desde respaldo: ${backups[0]}`)
}

setInterval(
async () => {
await backupCreds()
console.log('[♻️] Respaldo periódico realizado.')
},
5 * 60 * 1000
)

// Pairing-code linking (Baileys 7.1.1): request the code ONLY when the
// socket emits `qr` in connection.update — that is the signal the socket
// is ready (Baileys docs: the `qr` field fires even in pairing-code mode).
// The old 2-second setTimeout fired on a dead socket and never retried
// after reloadHandler recreated the socket.
let pairingCodePrinted = false
let pairingCodeInFlight = false
let pairingCodeAttempts = 0
const MAX_PAIRING_CODE_ATTEMPTS = 5

async function requestPairingCodeForBot() {
if (pairingCodePrinted || pairingCodeInFlight) return
if (fs.existsSync(`./${global.authFile}/creds.json`)) return
if (!methodCode && opcion !== '2') return
const sock = global.conn
if (!sock || typeof sock.requestPairingCode !== 'function') {
console.log('[LINK] requestPairingCode no disponible en este socket')
return
}
if (sock.authState?.creds?.registered) return
pairingCodeInFlight = true
pairingCodeAttempts++
const addNumber = String(global.botNumberCode || phoneNumber || '').replace(/[^0-9]/g, '')
console.log('[LINK] solicitando codigo de vinculacion, intento ' + pairingCodeAttempts + '/' + MAX_PAIRING_CODE_ATTEMPTS + ' para ' + addNumber)
try {
const codeBot = await sock.requestPairingCode(addNumber)
if (!codeBot) throw new Error('requestPairingCode devolvio vacio')
const formatted = codeBot.match(/.{1,4}/g)?.join('-') || codeBot
pairingCodePrinted = true
process.stdout.write('\n[CÓDIGO DE VINCULACIÓN] ' + formatted + '\n')
process.stdout.write('WhatsApp > Linked devices > Link with phone number > ' + formatted + '\n\n')
} catch (e) {
console.log('[LINK] error al pedir el codigo, intento ' + pairingCodeAttempts + ': ' + (e?.message || e) + ' statusCode=' + (e?.output?.statusCode || e?.output?.payload?.statusCode || 'n/a'))
} finally {
pairingCodeInFlight = false
}
}

let printingNoConn = false
async function connectionUpdate(update) {
const {connection, lastDisconnect, isNewLogin, qr} = update
if (connection === 'close') {
const _reason = new Boom(lastDisconnect?.error)?.output?.statusCode
process.stdout.write('[LINK] desconectado: reason=' + _reason + ' error=' + (lastDisconnect?.error?.message || lastDisconnect?.error || 'n/a') + '\n')
}
global.stopped = connection
if (isNewLogin) conn.isInit = true

if (connection === 'close' && !existsSync(`./${global.authFile}/creds.json`)) {
if (!printingNoConn) {
printingNoConn = true
await logCritical(chalk.bold.redBright('⚠️ SIN CONEXIÓN, BORRE LA CARPETA GataBotSession Y ESCANEA EL CÓDIGO QR ⚠️'))
setTimeout(() => {
printingNoConn = false
}, 1500)
}
}

const code = lastDisconnect?.error?.output?.statusCode || lastDisconnect?.error?.output?.payload?.statusCode
if (code && code !== DisconnectReason.loggedOut && conn?.ws.socket == null) {
await global.reloadHandler(true).catch(console.error)
global.timestamp.connect = new Date()
}

if (global.db.data == null) loadDatabase()
if ((qr != 0 && qr != undefined) || methodCodeQR) {
if (opcion == '1' || methodCodeQR) console.log(chalk.bold.yellow(mid.mCodigoQR))
}
if (qr && !pairingCodePrinted && pairingCodeAttempts < MAX_PAIRING_CODE_ATTEMPTS) {
// qr fires even in code mode and means the socket is ready (Baileys docs)
requestPairingCodeForBot().catch((e) => console.log('[LINK] error inesperado: ' + (e?.message || e)))
}

if (connection == 'open') {
console.log(chalk.bold.greenBright(mid.mConexion))
await joinChannels(conn)
}

let reason = new Boom(lastDisconnect?.error)?.output?.statusCode
if (connection === 'close') {
if (reason === DisconnectReason.badSession) {
console.log(chalk.bold.cyanBright(lenguajeGB['smsConexionOFF']()))
} else if (reason === DisconnectReason.connectionClosed) {
console.log(chalk.bold.magentaBright(lenguajeGB['smsConexioncerrar']()))
await restoreCreds()
await global.reloadHandler(true).catch(console.error)
} else if (reason === DisconnectReason.connectionLost) {
console.log(chalk.bold.blueBright(lenguajeGB['smsConexionperdida']()))
await restoreCreds()
await global.reloadHandler(true).catch(console.error)
} else if (reason === DisconnectReason.connectionReplaced) {
console.log(chalk.bold.yellowBright(lenguajeGB['smsConexionreem']()))
} else if (reason === DisconnectReason.loggedOut) {
console.log(chalk.bold.redBright(lenguajeGB['smsConexionOFF']()))
await global.reloadHandler(true).catch(console.error)
} else if (reason === DisconnectReason.restartRequired) {
console.log(chalk.bold.cyanBright(lenguajeGB['smsConexionreinicio']()))
await global.reloadHandler(true).catch(console.error)
} else if (reason === DisconnectReason.timedOut) {
console.log(chalk.bold.yellowBright(lenguajeGB['smsConexiontiem']()))
await global.reloadHandler(true).catch(console.error)
} else {
console.log(chalk.bold.redBright(lenguajeGB['smsConexiondescon'](reason, connection)))
}
}
}

process.on('uncaughtException', console.error)
process.on('unhandledRejection', (e) => console.log('[LINK] unhandledRejection: ' + (e?.message || e)))

let isInit = true
let handler = await import('./handler.js')
const safeOff = (ev, fn) => {
if (fn && typeof fn === 'function') conn.ev.off(ev, fn)
}
const safeOn = (ev, fn) => {
if (fn && typeof fn === 'function') conn.ev.on(ev, fn)
}

global.reloadHandler = async function (restatConn) {
try {
const Handler = await import(`./handler.js?update=${Date.now()}`).catch(console.error)
if (Handler && Object.keys(Handler).length) handler = Handler
} catch (e) {
console.error(e)
}
if (restatConn) {
const oldChats = global.conn.chats
try {
global.conn.ws.close()
} catch {}
conn.ev.removeAllListeners?.()
global.conn = makeWASocket(connectionOptions, {chats: oldChats})
isInit = true
}
if (!isInit) {
safeOff('messages.upsert', conn.handler)
safeOff('group-participants.update', conn.participantsUpdate)
safeOff('groups.update', conn.groupsUpdate)
safeOff('message.delete', conn.onDelete)
safeOff('call', conn.onCall)
safeOff('connection.update', conn.connectionUpdate)
safeOff('creds.update', conn.credsUpdate)
}

conn.welcome = lenguajeGB['smsWelcome']()
conn.bye = lenguajeGB['smsBye']()
conn.spromote = lenguajeGB['smsSpromote']()
conn.sdemote = lenguajeGB['smsSdemote']()
conn.sDesc = lenguajeGB['smsSdesc']()
conn.sSubject = lenguajeGB['smsSsubject']()
conn.sIcon = lenguajeGB['smsSicon']()
conn.sRevoke = lenguajeGB['smsSrevoke']()

conn.handler = handler.handler.bind(global.conn)
conn.participantsUpdate = handler.participantsUpdate.bind(global.conn)
conn.groupsUpdate = handler.groupsUpdate.bind(global.conn)
conn.onDelete = handler.deleteUpdate.bind(global.conn)
conn.onCall = handler.callUpdate.bind(global.conn)
conn.connectionUpdate = connectionUpdate.bind(global.conn)
conn.credsUpdate = saveCreds.bind(global.conn, true)
safeOn('messages.upsert', conn.handler)
safeOn('group-participants.update', conn.participantsUpdate)
safeOn('groups.update', conn.groupsUpdate)
safeOn('message.delete', conn.onDelete)
safeOn('call', conn.onCall)
safeOn('connection.update', conn.connectionUpdate)
safeOn('creds.update', conn.credsUpdate)
isInit = false
return true
}

if (global.gataJadibts) {
const readRutaJadiBot = fs.readdirSync(global.rutaJadiBot)
if (readRutaJadiBot.length > 0) {
const creds = 'creds.json'
for (const gjbts of readRutaJadiBot) {
const botPath = path.join(global.rutaJadiBot, gjbts)
if (fs.lstatSync(botPath).isDirectory()) {
const readBotPath = fs.readdirSync(botPath)
if (readBotPath.includes(creds)) {
gataJadiBot({
pathGataJadiBot: botPath,
m: null,
conn,
args: '',
usedPrefix: '/',
command: 'serbot'
})
}
}
}
}
}

// LIGHT MODE (Dec 2026, user request: make the bot light, remove useless
// commands). The loader below only loads core plugins. Everything else —
// downloaders, games, RPG/economy, adult, AI tools, sub-bot commands,
// spam/broadcast, shell exec — stays in the repo but is never loaded, so
// startup is faster, uses less RAM and shows fewer errors. Nothing here
// touches startup, linking or basic messaging.
// CUSTOM MENU (Dec 2026, owner Oussama): only the commands he listed stay.
// LIGHT_ENABLED_FILES re-enables exactly the files those commands need —
// the 5 downloaders, Google search, the audios menu and the voice effects.
// Adult (+18) content is NEVER re-enabled: any file starting with
// 'comandos+18-' is always disabled, even if it were listed below.
const LIGHT_ENABLED_FILES = new Set([
'buscador-google.js',
'descargas-yta.js',
'descargas-ytv.js',
'descargas-facebook.js',
'descargas-tiktok.js',
'descargas-ig.js',
'menu-audios.js',
'audio-efectos.js',
'osly-viewonce.js'
])
const LIGHT_DISABLED_PREFIXES = [
'descargas-',
'descarga-',
'rpg-',
'rol-rpg_',
'fun-',
'maker-',
'marker-',
'jadibot-',
'buscador-',
'comandos+18-',
'prueba',
'random-'
]
const LIGHT_DISABLED_FILES = new Set([
'_antiArabe.js',
'_anti-internacional.js',
'_antiprivado.js',
'_antitoxic.js',
'_antitrabas.js',
'_antiviewonce.js',
'_antivirus.js',
'_expired.js',
'_premium.js',
'_autoresponder.js',
'_chatbot.js',
'_simi.js',
'_autolevelup.js',
'_antilink2.js',
'_dlapk2.js',
'_porn-detector.js',
'afk-_afk.js',
'anonymous_chat.js',
'anonymous_chat_.js',
'convertidor-toanime.js',
'grupo-advertencia.js',
'grupo-advertencia_eliminar.js',
'grupo-condicion_user.js',
'grupo-config_time.js',
'grupo-destraba.js',
'grupo-edit_anti_internacional.js',
'grupo-fantasmas.js',
'grupo-nsfwHora.js',
'grupo-restaurarEnlace.js',
'grupo-kicknum-kicknun.js',
'herramienta-github-stalk.js',
'herramienta-save-list.js',
'herramientas-autoresponder_prompt.js',
'herramientas-chatGPT.js',
'herramientas-chatgpt-Voz.js',
'herramientas-chekresolution.js',
'herramientas-dallE.js',
'herramientas-deepseek.js',
'herramientas-gemini.js',
'herramientas-geminiimg.js',
'herramientas-getbio.js',
'herramientas-hd.js',
'herramientas-infobin.js',
'herramientas-inspect.js',
'herramientas-morce.js',
'herramientas-nowa.js',
'herramientas-obfuscator.js',
'herramientas-spamwa.js',
'herramientas-ssweb.js',
'herramientas-subirestado.js',
'herramientas-whatmusic.js',
'info-creadora.js',
'info-cuentas-oficiales.js',
'info-dashboard.js',
'info-donar.js',
'info-grupos-lista.js',
'info-gruposofc.js',
'info-instalar_GataBot.js',
'info-sc.js',
'info-speedtest.js',
'info-terminos, condiciones y privacidad.js',
'lista-advertidos.js',
'lista-bloqueados.js',
'lista-chats_baneados.js',
'lista-pareja.js',
'lista-premium.js',
'lista-usuarios_baneados.js',
'multi-menu.js',
'propietario(a)-add_vip.js',
'propietario(a)-autoadmin.js',
'propietario(a)-añadir -Diamantes.js',
'propietario(a)-añadir -Exp.js',
'propietario(a)-añadir-GataCoins.js',
'propietario(a)-añadir-Tokens.js',
'propietario(a)-boost.js',
'propietario(a)-broadcast-chats_grupales.js',
'propietario(a)-broadcast-chats_privados.js',
'propietario(a)-broadcast_totales.js',
'propietario(a)-clearallsession.js',
'propietario(a)-creargc.js',
'propietario(a)-del_vip.js',
'propietario(a)-eliminar-Diamantes.js',
'propietario(a)-eliminar-Exp.js',
'propietario(a)-eliminar-GataCoins.js',
'propietario(a)-exec.js',
'propietario(a)-exec2.js',
'propietario(a)-fetch_get.js',
'propietario(a)-join.js',
'propietario(a)-leavegc.js',
'propietario(a)-notificar.js',
'propietario(a)-notificar2.js',
'propietario(a)-reiniciar-usuario.js',
'propietario(a)-reporte.js',
'propietario(a)-settppbot.js',
'propietario(a)-update.js',
'reporte-conversacion.js',
'respuesta-reporte.js',
'scraper.js',
'so-a.js',
'so-lista.js',
'sticker-alimentar.js',
'sticker-circulo.js',
'sticker-dado.js',
'sticker-kiss.js',
'sticker-pat.js',
'sticker-pet.js',
'sticker-removebg.js',
'sticker-slap.js',
'sticker-smeme.js',
'sticker-stickerfilter.js',
'sticker-stickermarker.js'
])
function isLightDisabled(filename) {
if (filename.startsWith('comandos+18-')) return true
if (LIGHT_ENABLED_FILES.has(filename)) return false
if (LIGHT_DISABLED_FILES.has(filename)) return true
return LIGHT_DISABLED_PREFIXES.some((p) => filename.startsWith(p))
}

const pluginFolder = global.__dirname(join(__dirname, './plugins/index'))
const pluginFilter = (filename) => /\.js$/.test(filename)
global.plugins = {}
async function filesInit() {
const allFiles = readdirSync(pluginFolder).filter(pluginFilter)
const skippedFiles = allFiles.filter((f) => isLightDisabled(f))
if (skippedFiles.length) console.log('[LIGHT] plugins desactivados: ' + skippedFiles.length + ' de ' + allFiles.length)
for (const filename of allFiles.filter((f) => !isLightDisabled(f))) {
try {
const file = global.__filename(join(pluginFolder, filename))
const module = await import(file)
global.plugins[filename] = module.default || module
} catch (e) {
conn.logger.error(e)
delete global.plugins[filename]
}
}
}
filesInit()
.then((_) => Object.keys(global.plugins))
.catch(console.error)

global.reload = async (_ev, filename) => {
if (pluginFilter(filename)) {
if (isLightDisabled(filename)) return
const dir = global.__filename(join(pluginFolder, filename), true)
if (filename in global.plugins) {
if (existsSync(dir)) conn.logger.info(` SE ACTULIZADO - '${filename}' CON ÉXITO`)
else {
conn.logger.warn(`SE ELIMINO UN ARCHIVO : '${filename}'`)
return delete global.plugins[filename]
}
} else conn.logger.info(`SE DETECTO UN NUEVO PLUGINS : '${filename}'`)
const err = syntaxerror(readFileSync(dir), filename, {
sourceType: 'module',
allowAwaitOutsideFunction: true
})
if (err) conn.logger.error(`SE DETECTO UN ERROR DE SINTAXIS | SYNTAX ERROR WHILE LOADING '${filename}'\n${format(err)}`)
else {
try {
const module = await import(`${global.__filename(dir)}?update=${Date.now()}`)
global.plugins[filename] = module.default || module
} catch (e) {
conn.logger.error(`HAY UN ERROR REQUIERE EL PLUGINS '${filename}\n${format(e)}'`)
} finally {
global.plugins = Object.fromEntries(Object.entries(global.plugins).sort(([a], [b]) => a.localeCompare(b)))
}
}
}
}
Object.freeze(global.reload)
watch(pluginFolder, global.reload)
await global.reloadHandler()

async function _quickTest() {
const procs = [
spawn('ffmpeg'),
spawn('ffprobe'),
spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-filter_complex', 'color', '-frames:v', '1', '-f', 'webp', '-']),
spawn('convert'),
spawn('magick'),
spawn('gm'),
spawn('find', ['--version'])
]

const test = await Promise.all(
procs.map((p) =>
Promise.race([
new Promise((resolve) => {
p.on('close', (code) => {
resolve(code !== 127)
})
}),
new Promise((resolve) => {
p.on('error', () => {
resolve(false)
})
})
])
)
)

const [ffmpeg, ffprobe, ffmpegWebp, convert, magick, gm, find] = test
const s = (global.support = {
ffmpeg,
ffprobe,
ffmpegWebp,
convert,
magick,
gm,
find
})
Object.freeze(global.support)
}

function clearTmp() {
const tmpDir = join(__dirname, 'tmp')
if (!existsSync(tmpDir)) return
const filenames = readdirSync(tmpDir)
filenames.forEach((file) => {
const filePath = join(tmpDir, file)
try {
unlinkSync(filePath)
} catch {}
})
}

async function purgeSession() {
const sessionDir = './GataBotSession'
try {
if (!existsSync(sessionDir)) return
const files = await readdir(sessionDir)
const preKeys = files.filter((file) => file.startsWith('pre-key-'))
const now = Date.now()
const oneHourAgo = now - 24 * 60 * 60 * 1000
for (const file of preKeys) {
const filePath = join(sessionDir, file)
const fileStats = await stat(filePath)
if (fileStats.mtimeMs < oneHourAgo) {
try {
await unlink(filePath)
console.log(chalk.green(`[🗑️] Pre-key antigua eliminada: ${file}`))
} catch {}
} else {
console.log(chalk.yellow(`[ℹ️] Manteniendo pre-key activa: ${file}`))
}
}
console.log(chalk.cyanBright(`[🔵] Sesiones no esenciales eliminadas de ${global.authFile}`))
} catch {}
}

async function purgeSessionSB() {
const jadibtsDir = './GataJadiBot/'
try {
if (!existsSync(jadibtsDir)) return
const directories = await readdir(jadibtsDir)
let SBprekey = []
const now = Date.now()
const oneDayAgo = now - 24 * 60 * 60 * 1000
for (const dir of directories) {
const dirPath = join(jadibtsDir, dir)
const statsDir = await stat(dirPath)
if (statsDir.isDirectory()) {
const files = await readdir(dirPath)
const preKeys = files.filter((file) => file.startsWith('pre-key-') && file !== 'creds.json')
SBprekey = [...SBprekey, ...preKeys]
for (const file of preKeys) {
const filePath = join(dirPath, file)
const fileStats = await stat(filePath)
if (fileStats.mtimeMs < oneDayAgo) {
try {
await unlink(filePath)
console.log(chalk.bold.green(`${lenguajeGB.smspurgeOldFiles1()} ${file} ${lenguajeGB.smspurgeOldFiles2()}`))
} catch {}
}
}
}
}
if (SBprekey.length === 0) console.log(chalk.bold.green(lenguajeGB.smspurgeSessionSB1()))
else console.log(chalk.cyanBright(`[🔵] Pre-keys antiguas eliminadas de sub-bots: ${SBprekey.length}`))
} catch (err) {
console.log(chalk.bold.red(lenguajeGB.smspurgeSessionSB3() + err))
}
}

async function purgeOldFiles() {
const directories = ['./GataBotSession/', './GataJadiBot/']
for (const dir of directories) {
try {
if (!fs.existsSync(dir)) {
console.log(chalk.yellow(`[⚠] Carpeta no existe: ${dir}`))
continue
}
const files = await fsPromises.readdir(dir)
for (const file of files) {
if (file !== 'creds.json') {
const filePath = join(dir, file)
try {
await fsPromises.unlink(filePath)
} catch {}
}
}
} catch {}
}
}

setInterval(
async () => {
if (global.stopped === 'close' || !conn || !conn.user) return
await clearTmp()
console.log(chalk.bold.cyanBright(lenguajeGB.smsClearTmp()))
},
1000 * 60 * 3
)

setInterval(
async () => {
if (global.stopped === 'close' || !conn || !conn.user) return
await purgeSessionSB()
await purgeSession()
console.log(chalk.bold.cyanBright(lenguajeGB.smspurgeSession()))
//await purgeOldFiles()
//console.log(chalk.bold.cyanBright(lenguajeGB.smspurgeOldFiles()))
},
1000 * 60 * 10
)

_quickTest()
.then(() => conn.logger.info(chalk.bold(lenguajeGB['smsCargando']().trim())))
.catch(console.error)

let file = fileURLToPath(import.meta.url)
watchFile(file, () => {
unwatchFile(file)
console.log(chalk.bold.greenBright(lenguajeGB['smsMainBot']().trim()))
import(`${file}?update=${Date.now()}`)
})

async function isValidPhoneNumber(number) {
try {
number = number.replace(/\s+/g, '')
if (number.startsWith('+521')) {
number = number.replace('+521', '+52')
} else if (number.startsWith('+52') && number[4] === '1') {
number = number.replace('+52 1', '+52')
}
const parsedNumber = phoneUtil.parseAndKeepRawInput(number)
return phoneUtil.isValidNumber(parsedNumber)
} catch (error) {
return false
}
}

async function joinChannels(conn) {
for (const channelId of Object.values(global.ch)) {
await conn.newsletterFollow(channelId).catch(() => {})
}
}
