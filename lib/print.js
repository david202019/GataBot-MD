import {WAMessageStubType} from '@whiskeysockets/baileys'
import PhoneNumber from 'awesome-phonenumber'
import chalk from 'chalk'
import {watchFile} from 'fs'
import '../config.js'

const terminalImage = global.opts['img']? require('terminal-image'): ''
const urlRegex = (await import('url-regex-safe')).default({strict: false})

// Lbodiza/bot — réécriture Déc 2026: tout en français + gardes anti-crash.
// Baileys 7 envoie des messages sans expéditeur / sans chat (messages
// système, stubs) et des messageStubParameters en OBJETS (@lid): chaque
//.includes() /.endsWith() /.split() /.replace() /.map() sur une
// valeur possiblement undefined/null est désormais gardé. conn.getName()
// peut lever « reading endsWith » sur un JID null: on l'enveloppe.
const S = (v) => (v == null? '': String(v))
const jidNum = (j) => S(typeof j === 'string'? j: (j?.phoneNumber || j?.id || j?.lid || j?.jid || '')).split('@')[0].replace(/[^0-9]/g, '')
const stubJid = (p) => (typeof p === 'string'? p: (p?.phoneNumber || p?.id || p?.lid || p?.jid || ''))

export default async function (m, conn = {user: {}}) {
const safeGetName = async (jid) => {
try {
const n = await conn.getName(jid)
return n || ''
} catch {
return ''
}
}
let name_user
let _name = await safeGetName(m?.sender)
let sender = ''
try {
const digits = jidNum(m?.sender)
if (digits) {
const intl = PhoneNumber('+' + digits).getNumber('international')
sender = intl === undefined? '': intl + (_name && _name!== intl? ' ~' + _name: '')
}
} catch {}
let chat = await safeGetName(m?.chat)
let img
try {
if (global.opts['img']) img = /sticker|image/gi.test(m.mtype)? await terminalImage.buffer(await m.download()): false
} catch (e) {
console.error(e)
}
let filesize = 0
try {
const mm = m?.msg
if (mm) {
if (mm.vcard) filesize = mm.vcard.length
else if (mm.fileLength) filesize = mm.fileLength.low || mm.fileLength
else if (mm.axolotlSenderKeyDistributionMessage) filesize = mm.axolotlSenderKeyDistributionMessage.length
else if (m.text) filesize = m.text.length
} else if (m?.text) filesize = m.text.length
} catch {}
filesize = filesize || 0
let user = (global.db?.data?.users && global.db.data.users[m?.sender]) || {}
let me = ''
try {
const myDigits = S(conn.user?.jid).split('@')[0].replace(/[^0-9]/g, '')
me = myDigits? (PhoneNumber('+' + myDigits).getNumber('international') || ''): ''
} catch {}

const stubParams = Array.isArray(m?.messageStubParameters)? m.messageStubParameters: []
const stubNames = []
for (const p of stubParams) {
const j = stubJid(p)
stubNames.push(chalk.bold((j? await safeGetName(j): '') || 'Quelqu\'un'))
}
name_user = stubNames.join(', ')

const ctxInfo = m?.message?.extendedTextMessage?.contextInfo
const quotedPart = ctxInfo?.participant? String(ctxInfo.participant): ''
const senderName = _name || user.name || 'Cet utilisateur'
const quotedName = quotedPart? (await safeGetName(quotedPart) || quotedPart): 'Utilisateur inconnu'
const quotedLine = ctxInfo?.quotedMessage
? (ctxInfo.participant == m.sender
? '┃ ❖ ' + chalk.bold(senderName) + ' a répondu à son propre message.'
: '┃ ❖ ' + chalk.bold(senderName) + (quotedPart.includes('newsletter')
? ' a envoyé un message dans le canal'
: ' a répondu à ' + chalk.bold(quotedName)))
: ''
const chatStr = S(m?.chat)

console.log(
`
╭━━━━━━━━━━━━━━𖡼
┃ ❖ ${chalk.white.bold('Bot:')} ${chalk.cyan.bold('%s')}
┃ ❖ ${chalk.white.bold('Horaire:')} ${chalk.black.bgGreen('%s')}
┃ ❖ ${chalk.white.bold('Action:')} ${await formatMessageStubType(m?.messageStubType, name_user)}
┃ ❖ ${chalk.white.bold('Utilisateur:')} ${chalk.white('%s')} / ${chalk.bgMagentaBright.bold((user?.role || '').replace(/\*/g, ''))} / Premium » ${user?.premiumTime > 0? '✅': '❌'}
┃ ❖ ${chalk.white.bold('Ressources:')} ${chalk.yellow('%s%s')}
┃ ❖ %s
┃ ❖ ${chalk.white.bold('Poids du message:')} ${chalk.red('%s (%s %sB)')}
┃ ❖ ${chalk.white.bold('Type de message')} ${chalk.bgBlueBright.bold('[%s]')}\n%s
╰━━━━━━━━━━━━━━𖡼`.trim(),

me + (conn.user?.name == undefined? '': ' ~' + conn.user.name) + `${conn.user?.jid == global.conn?.user?.jid? '': ' '}`,
(m.messageTimestamp? new Date(1000 * (m.messageTimestamp.low || m.messageTimestamp)): new Date()).toTimeString(),
sender,
m? '': '',
`🆙 ${user.level?? 0} / ❇️ ${user.exp?? 0} / 💎 ${user.limit?? 0} / 🐱 ${user.money?? 0}`,
chatStr.includes('@s.whatsapp.net')
? `${chalk.white.bold('Privé:')} ${chalk.greenBright(`${m.sender} ~${user.name || _name}`)}`
: chatStr.includes('@g.us')
? `${chalk.white.bold('Groupe:')} ${chalk.magentaBright(`${m.chat} ~${chat}`)}`
: chatStr.includes('@newsletter')
? `${chalk.white.bold('Canal:')} ${chalk.yellowBright(`${m.chat} ~${chat}`)}`
: '',
filesize,
filesize === 0? 0: (filesize / 1009 ** Math.floor(Math.log(filesize) / Math.log(1000))).toFixed(1),
['',...'KMGTP'][Math.floor(Math.log(filesize) / Math.log(1000))] || '',
(await formaTxt(m?.mtype)) || 'Non spécifié',
quotedLine
)

if (img) console.log(img.trimEnd())
if (typeof m?.text === 'string' && m.text) {
let log = m.text.replace(/\u200e+/g, '')

let mdRegex = /(?<=(?:^|[\s\n])\S?)(?:([*_~`])(?!`)(.+?)\1|```((?:.|[\n\r])+?)```|`([^`]+?)`)(?=\S?(?:[\s\n]|$))/g
let mdFormat =
(depth = 4) =>
(_, type, text, monospace) => {
let types = {
_: 'italic',
'*': 'bold',
'~': 'strikethrough',
'`': 'bgGray'
}
text = text || monospace
let formatted =!types[type] || depth < 1? text: chalk[types[type]](text.replace(/`/g, '').replace(mdRegex, mdFormat(depth - 1)))
return formatted
}
log = log.replace(mdRegex, mdFormat(4))
log = log
.split('\n')
.map((line) => {
if (line.trim().startsWith('>')) {
return chalk.bgGray.dim(line.replace(/^>/, '┃'))
} else if (/^([1-9]|[1-9][0-9])\./.test(line.trim())) {
return line.replace(/^(\d+)\./, (match, number) => {
const padding = number.length === 1? ' ': ' '
return padding + number + '.'
})
} else if (/^[-*]\s/.test(line.trim())) {
return line.replace(/^[*-]/, ' •')
}
return line
})
.join('\n')
if (log.length < 1024)
log = log.replace(urlRegex, (url, i, text) => {
let end = url.length + i
return i === 0 || end === text.length || (/^\s$/.test(text[end]) && /^\s$/.test(text[i - 1]))? chalk.blueBright(url): url
})
log = log.replace(mdRegex, mdFormat(4))
if (m.mentionedJid) for (let u of m.mentionedJid) {
const j = typeof u === 'string'? u: (u?.phoneNumber || u?.id || u?.lid || u?.jid || '')
if (!j) continue
log = log.replace('@' + j.split('@')[0], chalk.blueBright('@' + (await safeGetName(j))))
}
console.log(m.error!= null? chalk.red(log): m.isCommand? chalk.yellow(log): log)
}

if (Array.isArray(m?.messageStubParameters) && m.messageStubParameters.length) {
const parts = []
for (const p of m.messageStubParameters) {
const j = stubJid(p)
if (!j) continue
const name = await safeGetName(j)
let phoneNumber = ''
try {
const digits = j.split('@')[0].replace(/[^0-9]/g, '')
if (digits) phoneNumber = PhoneNumber('+' + digits).getNumber('international') || ''
} catch {}
if (name) parts.push(chalk.gray(`${phoneNumber} (${name})`))
}
if (parts.length) console.log(parts.join(', '))
}

if (/document/i.test(m?.mtype || '')) console.log(`🗂️ ${m.msg?.fileName || m.msg?.displayName || 'Document'}`)
else if (/ContactsArray/i.test(m?.mtype || '')) console.log(`👨‍👩‍👧‍👦 ${' ' || ''}`)
else if (/contact/i.test(m?.mtype || '')) console.log(`👨 ${m.msg?.displayName || ''}`)
else if (/audio/i.test(m?.mtype || '')) {
const duration = m.msg?.seconds || 0
console.log(
`${m.msg?.ptt? '🎤ㅤ(PTT ': '🎵ㅤ('}AUDIO) ${Math.floor(duration / 60)
.toString()
.padStart(2, 0)}:${(duration % 60).toString().padStart(2, 0)}`
)
}
console.log()
}
let file = global.__filename(import.meta.url)
watchFile(file, () => {
console.log(chalk.redBright("Update 'lib/print.js'"))
})

async function formatMessageStubType(messageStubType, name_user) {
switch (messageStubType) {
case 0:
return 'Inconnu'
case 1:
return 'Révoqué'
case 2:
return 'Texte chiffré'
case 20:
return 'Groupe créé'
case 21:
return 'Nom du groupe modifié'
case 22:
return 'Image du groupe modifiée'
case 23:
return 'Nouveau lien du groupe'
case 24:
return 'Nouvelle description du groupe'
case 25:
return 'Restrictions du groupe modifiées'
case 26:
return 'Qui peut envoyer des messages dans le groupe: modifié'
case 27:
return `${name_user} a rejoint le groupe`
case 28:
return `${name_user} a été exclu(e) du groupe`
case 29:
return `${name_user} est devenu admin du groupe`
case 30:
return `${name_user} n'est plus admin du groupe`
case 31:
return `${name_user} a été invité(e) dans le groupe`
case 32:
return `${name_user} a quitté le groupe`
case 145:
return `« Approuver les nouveaux membres » configuré dans le groupe`
case 171:
return `« Ajouter d'autres membres » configuré dans le groupe`
default:
return messageStubType!= null? `Évènement ${messageStubType}`: 'Inconnu'
}
}

async function formatMessageTypes(messageStubType, mid) {
switch (messageStubType) {
case 'conversation':
return 'Conversation'
case 'imageMessage':
return 'Image'
case 'contactMessage':
return 'Contact'
case 'locationMessage':
return 'Localisation'
case 'extendedTextMessage':
return 'Texte'
case 'documentMessage':
return 'Document'
case 'audioMessage':
return 'Audio'
case 'videoMessage':
return 'Vidéo'
case 'call':
return 'Appel'
case 'chat':
return 'Chat'
case 'protocolMessage':
return 'Chiffré'
case 'contactsArrayMessage':
return 'Liste de contacts'
case 'highlyStructuredMessage':
return 'Structuré'
case 'fastRatchetKeySenderKeyDistributionMessage':
return 'Distribution de clés'
case 'sendPaymentMessage':
return 'Message de paiement'
case 'liveLocationMessage':
return 'Localisation en direct'
case 'requestPaymentMessage':
return 'Demande de paiement'
case 'declinePaymentRequestMessage':
return 'Refus de demande de paiement'
case 'cancelPaymentRequestMessage':
return 'Annulation de demande de paiement'
case 'templateMessage':
return 'Message modèle'
case 'stickerMessage':
return 'Sticker'
case 'groupInviteMessage':
return 'Invitation au groupe'
case 'templateButtonReplyMessage':
return 'Réponse de bouton de modèle'
case 'productMessage':
return 'Produit'
case 'deviceSentMessage':
return 'Message envoyé par appareil'
case 'messageContextInfo':
return 'Contexte du message'
case 'listMessage':
return 'Liste'
case 'viewOnceMessage':
return 'Message à vue unique'
case 'orderMessage':
return 'Commande'
case 'listResponseMessage':
return 'Réponse de liste'
case 'ephemeralMessage':
return 'Éphémère'
case 'invoiceMessage':
return 'Facture'
case 'buttonsMessage':
return 'Boutons'
case 'buttonsResponseMessage':
return 'Réponse de boutons'
case 'paymentInviteMessage':
return 'Invitation de paiement'
case 'interactiveMessage':
return 'Interactif'
case 'reactionMessage':
return 'Réaction'
case 'stickerSyncRmrMessage':
return 'Synchronisation de sticker'
case 'interactiveResponseMessage':
return 'Réponse interactive'
case 'pollCreationMessage':
return 'Création de sondage'
case 'pollUpdateMessage':
return 'Mise à jour de sondage'
case 'keepInChatMessage':
return 'Message conservé dans le chat'
case 'documentWithCaptionMessage':
return 'Document avec légende'
case 'requestPhoneNumberMessage':
return 'Demande de numéro de téléphone'
case 'viewOnceMessageV2':
return 'Message à vue unique v2'
case 'encReactionMessage':
return 'Réaction chiffrée'
case 'editedMessage':
return 'Message modifié'
case 'viewOnceMessageV2Extension':
return 'Extension de message à vue unique v2'
case 'pollCreationMessageV2':
return 'Création de sondage v2'
case 'scheduledCallCreationMessage':
return 'Appel programmé'
case 'groupMentionedMessage':
return 'Mention dans le groupe'
case 'pinInChatMessage':
return 'Message épinglé dans le chat'
case 'pollCreationMessageV3':
return 'Création de sondage v3'
case 'scheduledCallEditMessage':
return 'Modification d\'appel programmé'
case 'ptvMessage':
return 'Message PTV'
case 'botInvokeMessage':
return 'Invocation de bot'
case 'callLogMesssage':
return 'Journal d\'appel'
case 'messageHistoryBundle':
return 'Paquet d\'historique de messages'
case 'encCommentMessage':
return 'Commentaire chiffré'
case 'bcallMessage':
return 'Message d\'appel B'
case 'lottieStickerMessage':
return 'Message de sticker Lottie'
case 'eventMessage':
return 'Évènement'
case 'commentMessage':
return 'Commentaire'
case 'newsletterAdminInviteMessage':
return 'Message d\'invitation d\'administrateur'
case 'extendedTextMessageWithParentKey':
return 'Message texte avec clé parente'
case 'placeholderMessage':
return 'Espace réservé'
case 'encEventUpdateMessage':
return 'Mise à jour d\'évènement chiffré'
default:
return messageStubType || 'Non spécifié'
}
}

async function formaTxtStub(messageType_) {
if (messageType_ == null) return 'Inconnu'
if (typeof messageType_ === 'number') return `Évènement ${messageType_}`
if (typeof messageType_!== 'string' ||!messageType_) return 'Inconnu'
let words = messageType_.split('_').filter(Boolean)
if (!words.length) return 'Inconnu'
let formattedMessage = words.map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
formattedMessage = formattedMessage.join(' ')
return formattedMessage
}

async function formaTxt(messageType) {
if (messageType == null || typeof messageType!== 'string' ||!messageType) return 'Non spécifié'
let formattedMessage = messageType.charAt(0).toUpperCase() + messageType.slice(1)
formattedMessage = formattedMessage.replace(/([A-Z])/g, ' $1').trim()
return formattedMessage
}
