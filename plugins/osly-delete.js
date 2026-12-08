// Osly — supprimer le groupe (.lmi7waya) — propriétaire seulement.
// Exécution immédiate, sans confirmation :
//   .lmi7waya → expulse TOUS les participants (y compris les
//                propriétaires), puis le bot quitte le groupe.
// Personne ne reste dans le groupe : le groupe disparaît.
// Action irréversible.
const digitsOf = (v) => String(typeof v === 'string' ? v : (v?.phoneNumber || v?.id || v?.lid || v?.jid || '')).split('@')[0].replace(/[^0-9]/g, '')
const jidOf = (v) => String(typeof v === 'string' ? v : (v?.phoneNumber || v?.id || v?.lid || v?.jid || ''))
const ownerDigits = () => [...(global.owner || [])].map((v) => String(v).replace(/[^0-9]/g, '')).filter(Boolean)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const handler = async (m, {conn, isOwner, isROwner}) => {
  // Le propriétaire contourne tout : seuls les 3 propriétaires globaux
  // peuvent utiliser cette commande, même sans être admin du groupe.
  const senderDigits = digitsOf(m.sender)
  const isAnOwner = isOwner || isROwner || (senderDigits && ownerDigits().includes(senderDigits))
  if (!isAnOwner) return m.reply(`❌ *Cette commande est réservée au propriétaire du bot.*`, m.chat)
  if (!m.isGroup) return m.reply(`❌ *Cette commande ne fonctionne que dans un groupe.*`, m.chat)

  let meta
  try {
    meta = await conn.groupMetadata(m.chat)
  } catch (e) {
    return m.reply(`❌ *Impossible de lire les membres du groupe.*`, m.chat)
  }
  const parts = Array.isArray(meta?.participants) ? meta.participants : []
  const botDigits = digitsOf(conn.user?.jid)
  const me = parts.find((x) => digitsOf(jidOf(x)) && digitsOf(jidOf(x)) === botDigits)
  const myAdmin = me ? (me.admin === 'admin' || me.admin === 'superadmin') : false
  if (!myAdmin) return m.reply(`❌ *Je dois être admin du groupe pour supprimer ce groupe.*`, m.chat)

  const targets = parts.map(jidOf).filter((jid) => jid && digitsOf(jid) !== botDigits)
  if (!targets.length) {
    try { await conn.groupLeave(m.chat) } catch (e) {}
    return
  }
  await m.reply(`⏳ *Suppression du groupe en cours…*\n${targets.length} membre(s) à expulser.`, m.chat)
  let ok = 0
  let fail = 0
  for (let i = 0; i < targets.length; i += 10) {
    const batch = targets.slice(i, i + 10)
    try {
      const res = await conn.groupParticipantsUpdate(m.chat, batch, 'remove')
      if (Array.isArray(res)) {
        for (const r of res) {
          if (String(r?.status || '') === '200') ok++
          else fail++
        }
      } else {
        ok += batch.length
      }
    } catch (e) {
      fail += batch.length
    }
    if (i + 10 < targets.length) await sleep(800)
  }
  await m.reply(`✅ *Groupe supprimé : ${ok} membre(s) expulsé(s)${fail ? `, ${fail} échec(s)` : ''}.*\nLe bot quitte le groupe…`, m.chat)
  try { await conn.groupLeave(m.chat) } catch (e) {}
}
handler.help = ['lmi7waya']
handler.tags = ['owner']
handler.command = /^(lmi7waya)$/i
handler.group = true
handler.rowner = true
export default handler
