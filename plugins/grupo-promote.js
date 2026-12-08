// Lbodiza/bot — promouvoir (.tl3 / .promote) — Déc 2026 : réécriture.
// L'ancien code plantait : `+` unaire devant une chaîne (NaN),
// `number.length` sur undefined, et il répondait « promu » même en cas
// d'échec. Accepte mention, message cité ou numéro tapé (+ accepté).
const digitsOf = (v) => String(typeof v === 'string' ? v : (v?.phoneNumber || v?.id || v?.lid || v?.jid || '')).split('@')[0].replace(/[^0-9]/g, '')

let handler = async (m, {conn, usedPrefix, command, text, isOwner, isROwner}) => {
  // Le propriétaire contourne le contrôle "restrict" (Dec 2026).
  if (!global.db.data.settings[conn.user.jid].restrict && !isOwner && !isROwner)
    return conn.reply(m.chat, `${lenguajeGB['smsAvisoAG']()}${lenguajeGB['smsSoloOwner']()}`, fkontak, m)
  const p = usedPrefix || '.'
  const usage = `⬆️ *PROMOUVOIR — ${p + command} @personne*\n\nMentionne la personne à promouvoir, réponds à son message ou écris son numéro.\nExemple : ${p + command} @personne\nExemple : ${p + command} 212612345678`
  let target = ''
  if (m.mentionedJid && m.mentionedJid[0]) target = String(m.mentionedJid[0])
  else if (m.quoted && m.quoted.sender) target = String(m.quoted.sender)
  else if (text) {
    const d = String(text).replace(/[^0-9]/g, '')
    if (d.length >= 9 && d.length <= 15) target = d + '@s.whatsapp.net'
  }
  if (!target) return m.reply(usage, m.chat)
  const digits = digitsOf(target)
  let res
  try {
    res = await conn.groupParticipantsUpdate(m.chat, [target], 'promote')
  } catch (e) {
    return m.reply(`❌ *Impossible de promouvoir @${digits} : vérifie que je suis admin du groupe.*`, m.chat, {mentions: [target]})
  }
  const status = Array.isArray(res) && res[0] ? String(res[0].status || '') : ''
  if (status === '403') return m.reply(`❌ *Je ne peux pas promouvoir @${digits} : je dois être admin du groupe.*`, m.chat, {mentions: [target]})
  if (status === '404') return m.reply(`❌ *Personne introuvable : @${digits} n'est pas dans ce groupe.*`, m.chat, {mentions: [target]})
  return m.reply(`✅ *@${digits} est maintenant admin du groupe.*`, m.chat, {mentions: [target]})
}
handler.command = /^(promote|daradmin|darpoder|tl3)$/i
handler.group = true
handler.admin = true
handler.botAdmin = true
export default handler
