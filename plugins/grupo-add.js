// Lbodiza/bot — ajouter (.add) — Déc 2026 : tout en français + @lid.
// Accepte un numéro AVEC + et espaces/tirets (+212..., 212 6..., 212-6...),
// une mention ou un message cité. Le + était rejeté avant (l'ancien
// code levait une erreur dès que le texte contenait '+').
const digitsOf = (v) => String(typeof v === 'string' ? v : (v?.phoneNumber || v?.id || v?.lid || v?.jid || '')).split('@')[0].replace(/[^0-9]/g, '')

let handler = async (m, {conn, args, text, usedPrefix, command, isOwner, isROwner}) => {
  // Le propriétaire contourne le contrôle "restrict" (Dec 2026).
  if (!global.db.data.settings[conn.user.jid].restrict && !isOwner && !isROwner)
    return conn.reply(m.chat, `${lenguajeGB['smsAvisoAG']()}${lenguajeGB['smsSoloOwner']()}`, fkontak, m)
  const p = usedPrefix || '.'
  const usage = `➕ *AJOUTER — ${p + command} <numéro>*\n\nAjoute une personne au groupe avec son numéro (le + est accepté).\nExemple : ${p + command} +212612345678\nExemple : ${p + command} 212612345678`
  // Cible : mention, message cité ou numéro tapé (avec + / espaces / tirets).
  let target = ''
  if (m.mentionedJid && m.mentionedJid[0]) target = String(m.mentionedJid[0])
  else if (m.quoted && m.quoted.sender) target = String(m.quoted.sender)
  else if (text) {
    const d = String(text).replace(/[^0-9]/g, '')
    if (d.length >= 9 && d.length <= 15) target = d + '@s.whatsapp.net'
  }
  if (!target) return m.reply(usage, m.chat)
  const digits = digitsOf(target)
  if (!digits) return m.reply(usage, m.chat)
  let group = m.chat
  // 1) Ajout direct (nécessite que le bot soit admin du groupe).
  try {
    let res = await conn.groupParticipantsUpdate(group, [target], 'add')
    let status = Array.isArray(res) && res[0] ? String(res[0].status || '') : ''
    if (status === '200' || status === '' || !status) {
      return m.reply(`✅ *@${digits} a été ajouté(e) au groupe.*`, m.chat, {mentions: [target]})
    }
    if (status === '403') {
      // 2) Confidentialité du numéro : envoi du lien d'invitation en privé.
      let link = 'https://chat.whatsapp.com/' + (await conn.groupInviteCode(group))
      await conn.reply(target, `${mid.smsAdd}\n\n${link}`, m, {mentions: [m.sender]})
      return m.reply(`📩 *Je n'ai pas pu ajouter @${digits} directement (confidentialité WhatsApp). Je lui ai envoyé le lien d'invitation en privé.*`, m.chat, {mentions: [target]})
    }
    if (status === '404') return m.reply(`❌ *Numéro introuvable sur WhatsApp : ${digits}*`, m.chat)
    if (status === '408') return m.reply(`❌ *@${digits} a quitté ce groupe récemment, il ne peut pas être rajouté tout de suite.*`, m.chat, {mentions: [target]})
    return m.reply(`❌ *Impossible d'ajouter @${digits} (code ${status}). Vérifie que je suis admin du groupe.*`, m.chat, {mentions: [target]})
  } catch (e) {
    // 3) Dernier recours : lien d'invitation en privé.
    try {
      let link = 'https://chat.whatsapp.com/' + (await conn.groupInviteCode(group))
      await conn.reply(target, `${mid.smsAdd}\n\n${link}`, m, {mentions: [m.sender]})
      return m.reply(`📩 *Ajout direct impossible, j'ai envoyé le lien d'invitation à @${digits} en privé.*`, m.chat, {mentions: [target]})
    } catch (_) {
      return m.reply(`❌ *Impossible d'ajouter @${digits}. Vérifie que je suis admin du groupe et que le numéro est correct.*`, m.chat, {mentions: [target]})
    }
  }
}
handler.help = ['add', '+'].map((v) => v + ' numéro')
handler.tags = ['group']
handler.command = /^(add|agregar|invitar|invite|añadir|\+)$/i
handler.group = true
handler.admin = true
handler.botAdmin = true
handler.fail = null
export default handler
