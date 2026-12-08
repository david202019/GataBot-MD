// Osly — .tmjnin : expulser + bannir du bot 365 ans (stickers vocaux / spam).
// Limite honnête : un bot ne peut PAS bannir un numéro de WhatsApp lui-même
// (seul WhatsApp / Meta peut le faire). Ce que fait .tmjnin :
//   1) la personne est expulsée du groupe,
//   2) elle est bannie du BOT pendant 365 ans (aucune commande ne fonctionne
//      pour elle, handler.js bloque ses messages tant que le bannissement
//      est actif, puis il expire tout seul).
// Usage : réponds au message de la personne avec .tmjnin,
//         ou tape .tmjnin @personne
// .untmjnin @personne : lever le bannissement avant la fin des 365 ans.
// Message montré à la personne bannie (en arabe, handler.js) :
// « تم حظرك من استعمال الكوسان لمدة 365 سنة »
// Si elle demande pardon (« طلب السماحة », « سمح ليا », « سمح لي », « شفق عليا »),
// le bot répond « وااااهاهاهاها مدلول مع كرك » et l'expulse (handler.js).
// Réservé aux admins du groupe et aux propriétaires.
// Aucun signalement massif : Baileys ne permet pas d'envoyer des
// signalements, WhatsApp ne compte qu'un seul signalement par compte et
// les répéter risquerait de faire bannir le numéro DU BOT, pas la cible.
const digitsOf = (v) => String(typeof v === 'string' ? v : (v?.phoneNumber || v?.id || v?.lid || v?.jid || '')).split('@')[0].replace(/[^0-9]/g, '')
const TMJNIN_YEARS = 365
// 365 ans : on ajoute 365 années à la date (pas 365 jours).
const tmjninUntilFrom = (now) => { const d = new Date(now); d.setFullYear(d.getFullYear() + TMJNIN_YEARS); return d.getTime() }
const fmtUntil = (ts) => {
  try {
    return new Date(ts).toLocaleString('fr-FR', {timeZone: 'Africa/Casablanca', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit'})
  } catch {
    return new Date(ts).toLocaleString('fr-FR')
  }
}

const handler = async (m, {conn, command, args}) => {
  const isUnban = String(command || '').toLowerCase() === 'untmjnin'
  // Cible : mention, message cité, ou numéro tapé.
  let target = (m.mentionedJid && m.mentionedJid[0]) ? String(m.mentionedJid[0]) : (m.quoted && m.quoted.sender ? String(m.quoted.sender) : '')
  if (!target && args && args[0]) {
    const d = String(args[0]).replace(/[^0-9]/g, '')
    if (d) target = d + '@s.whatsapp.net'
  }
  const usage = isUnban
    ? `❓ *LEVER LE BANNISSEMENT — .untmjnin @personne*\n\nMentionne la personne ou réponds à son message.\nExemple : .untmjnin @personne`
    : `❓ *TMJNIN — .tmjnin @personne*\n\nMentionne la personne à sanctionner ou réponds à son message (par exemple son sticker vocal).\nExemple : .tmjnin @personne`
  if (!target) return m.reply(usage, m.chat)
  const digits = digitsOf(target)
  const botDigits = digitsOf(conn.user?.jid)
  if (digits && botDigits && digits === botDigits) return m.reply(`❌ *Je ne peux pas sanctionner le bot lui-même.*`, m.chat)
  const ownerNums = [...(global.owner || [])].map((v) => String(v).replace(/[^0-9]/g, '')).filter(Boolean)
  if (digits && ownerNums.includes(digits)) return m.reply(`❌ *Je ne peux pas sanctionner le propriétaire du bot.*`, m.chat)

  if (!global.db?.data?.users) return m.reply(`❌ *Base de données indisponible, réessaie plus tard.*`, m.chat)
  if (typeof global.db.data.users[target] !== 'object') global.db.data.users[target] = {}
  const rec = global.db.data.users[target]

  if (isUnban) {
    rec.banned = false
    rec.BannedReason = ''
    rec.tmjninUntil = 0
    return m.reply(`✅ *@${digits} n'est plus banni(e) du bot : il/elle peut de nouveau utiliser les commandes.*`, m.chat, {mentions: [target]})
  }

  // 1) Bannissement du BOT pendant 365 ans.
  const until = tmjninUntilFrom(Date.now())
  rec.banned = true
  rec.BannedReason = 'Stickers vocaux / spam dans le groupe'
  rec.messageSpam = 'Stickers vocaux / spam dans le groupe — banni(e) du bot pour 365 ans'
  rec.tmjninUntil = until

  // 2) Expulsion du groupe (le bot doit être admin).
  let res
  try {
    res = await conn.groupParticipantsUpdate(m.chat, [target], 'remove')
  } catch (e) {
    return m.reply(`❌ *Impossible d'expulser @${digits} : vérifie que je suis admin du groupe.*\n⚠️ Le bannissement du bot (365 ans) est quand même actif.`, m.chat, {mentions: [target]})
  }
  const status = Array.isArray(res) && res[0] ? String(res[0].status || '') : ''
  if (status === '403') return m.reply(`❌ *Je ne peux pas expulser @${digits} : je dois être admin du groupe.*\n⚠️ Le bannissement du bot (365 ans) est quand même actif.`, m.chat, {mentions: [target]})
  if (status === '404') {
    return m.reply(`⚠️ *@${digits} n'est pas dans ce groupe, mais il/elle est banni(e) du bot pendant 365 ans (jusqu'au ${fmtUntil(until)}).*`, m.chat, {mentions: [target]})
  }
  return m.reply(`🚫 *@${digits} a été expulsé(e) du groupe et banni(e) du bot pendant 365 ans (jusqu'au ${fmtUntil(until)}).*\n\nMotif : stickers vocaux / spam qui dérangent les membres du groupe.\n\n⚠️ Un bot ne peut pas bannir un numéro de WhatsApp lui-même : seul WhatsApp peut le faire. Si cette personne harcèle vraiment les membres, signale son message une fois depuis WhatsApp (appuie longuement sur le message > Signaler).\n\nℹ️ Après 365 ans, il/elle pourra de nouveau utiliser le bot. Pour lever le bannissement plus tôt : .untmjnin @${digits}`, m.chat, {mentions: [target]})
}
handler.help = ['tmjnin', 'untmjnin']
handler.tags = ['group']
handler.command = /^(tmjnin|untmjnin)$/i
handler.admin = true
handler.group = true
handler.botAdmin = true
export default handler
