// Osly — supprimer le groupe (.delete) — propriétaire seulement.
// Deux étapes, car c'est irréversible :
//   .delete        → avertissement + demande de confirmation
//   .delete oui    → expulse TOUS les participants (y compris les
//                    propriétaires), puis le bot quitte le groupe.
// Personne ne reste dans le groupe : le groupe disparaît.
const digitsOf = (v) => String(typeof v === 'string' ? v : (v?.phoneNumber || v?.id || v?.lid || v?.jid || '')).split('@')[0].replace(/[^0-9]/g, '')
const jidOf = (v) => String(typeof v === 'string' ? v : (v?.phoneNumber || v?.id || v?.lid || v?.jid || ''))
const ownerDigits = () => [...(global.owner || [])].map((v) => String(v).replace(/[^0-9]/g, '')).filter(Boolean)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const handler = async (m, {conn, usedPrefix, text, isOwner, isROwner}) => {
  const p = usedPrefix || '.'
  // Le propriétaire contourne tout : seuls les 3 propriétaires globaux
  // peuvent utiliser cette commande, même sans être admin du groupe.
  const senderDigits = digitsOf(m.sender)
  const isAnOwner = isOwner || isROwner || (senderDigits && ownerDigits().includes(senderDigits))
  if (!isAnOwner) return m.reply(`❌ *Cette commande est réservée au propriétaire du bot.*`, m.chat)
  if (!m.isGroup) return m.reply(`❌ *Cette commande ne fonctionne que dans un groupe.*`, m.chat)

  const arg = String(text || '').trim().toLowerCase()
  const pending = global._oslyDeletePending || (global._oslyDeletePending = {})

  // ── Étape 2 : confirmation → exécution ──────────────────────────────
  if (arg === 'oui' || arg === 'yes' || arg === 'confirmer' || arg === 'confirm') {
    const req = pending[m.chat]
    if (!req || req.by !== senderDigits || Date.now() - req.at > 120000) {
      return m.reply(`❌ *Aucune suppression en attente.*\nÉcris d'abord ${p}delete pour demander la suppression du groupe.`, m.chat)
    }
    delete pending[m.chat]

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
    return
  }

  // ── Étape 1 : avertissement + demande de confirmation ──────────────
  let meta
  try {
    meta = await conn.groupMetadata(m.chat)
  } catch (e) {
    return m.reply(`❌ *Impossible de lire les membres du groupe.*`, m.chat)
  }
  const parts = Array.isArray(meta?.participants) ? meta.participants : []
  const botDigits = digitsOf(conn.user?.jid)
  const count = parts.filter((x) => digitsOf(jidOf(x)) !== botDigits).length
  pending[m.chat] = {by: senderDigits, at: Date.now(), count}
  return m.reply(`⚠️ *SUPPRIMER CE GROUPE ?*\n\nCette action est *irréversible* :\n• ${count} membre(s) seront expulsés d'un coup (tout le monde, y compris les propriétaires)\n• Ensuite, le bot quittera le groupe\n• Plus personne ne restera dans le groupe\n\nPour confirmer, écris :\n${p}delete oui\n\n(La confirmation expire dans 2 minutes.)`, m.chat)
}
handler.help = ['delete']
handler.tags = ['owner']
handler.command = /^(delete)$/i
handler.group = true
handler.rowner = true
export default handler
