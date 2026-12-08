// Lbodiza/bot — expulser (.5rj / .kick) — Déc 2026 : tout en français + @lid.
// Gardes : mentionedJid / quoted peuvent être absents, le bot lui-même
// et les propriétaires ne peuvent pas être expulsés.
const digitsOf = (v) => String(typeof v === 'string' ? v : (v?.phoneNumber || v?.id || v?.lid || v?.jid || '')).split('@')[0].replace(/[^0-9]/g, '')

const handler = async (m, {conn, usedPrefix, command, isOwner, isROwner}) => {
  // Le propriétaire contourne le contrôle "restrict" (Dec 2026).
  if (!global.db.data.settings[conn.user.jid].restrict && !isOwner && !isROwner)
    return conn.reply(m.chat, `${lenguajeGB['smsAvisoAG']()}${lenguajeGB['smsSoloOwner']()}`, fkontak, m)
  const p = usedPrefix || '.'
  const usage = `❓ *EXPULSER — ${p + command} @personne*\n\nMentionne la personne à expulser ou réponds à son message.\nExemple : ${p + command} @personne`
  const target = (m.mentionedJid && m.mentionedJid[0]) ? String(m.mentionedJid[0]) : (m.quoted && m.quoted.sender ? String(m.quoted.sender) : '')
  if (!target) return m.reply(usage, m.chat)
  const digits = digitsOf(target)
  const botDigits = digitsOf(conn.user?.jid)
  if (digits && botDigits && digits === botDigits) return
  const ownerNums = [...(global.owner || [])].map((v) => String(v).replace(/[^0-9]/g, '')).filter(Boolean)
  if (digits && ownerNums.includes(digits))
    return m.reply(`❌ *Je ne peux pas expulser le propriétaire du bot.*`, m.chat)
  let res
  try {
    res = await conn.groupParticipantsUpdate(m.chat, [target], 'remove')
  } catch (e) {
    return m.reply(`❌ *Impossible d'expulser @${digits} : vérifie que je suis admin du groupe.*`, m.chat, {mentions: [target]})
  }
  const status = Array.isArray(res) && res[0] ? String(res[0].status || '') : ''
  if (status === '403') return m.reply(`❌ *Je ne peux pas expulser @${digits} : je dois être admin du groupe.*`, m.chat, {mentions: [target]})
  if (status === '404') return m.reply(`❌ *Personne introuvable : @${digits} n'est pas dans ce groupe.*`, m.chat, {mentions: [target]})
  return m.reply(`✅ *@${digits} a été expulsé(e) du groupe.*`, m.chat, {mentions: [target]})
}
handler.command = /^(kick|echar|hechar|sacar|ban|5rj)$/i
handler.admin = true
handler.group = true
handler.botAdmin = true
export default handler
