// Osly — supprimer le groupe (.lmi7waya) — propriétaire seulement.
// Exécution immédiate, sans confirmation :
//   .lmi7waya → expulse TOUS les participants EN UN SEUL APPEL
//                (y compris les propriétaires et les admins),
//                puis le bot quitte le groupe.
// Personne ne reste dans le groupe : le groupe disparaît.
// Action irréversible.
//
// Pourquoi l'ancienne version n'expulsait que 5 membres :
// la liste venait d'un seul appel groupMetadata, servi ici par le
// cache du bot (main.js : groupMetadata / cachedGroupMetadata) —
// les membres absents de cet instantané n'étaient jamais comptés.
// La nouvelle version force un rafraîchissement, fusionne avec les
// métadonnées en cache, déduplique par numéro (@lid ↔ numéro), et
// expulse tout le monde en un seul appel.
const digitsOf = (v) => String(typeof v === 'string' ? v : (v?.phoneNumber || v?.id || v?.lid || v?.jid || '')).split('@')[0].replace(/[^0-9]/g, '')
const rawOf = (v) => String(typeof v === 'string' ? v : (v?.phoneNumber || v?.id || v?.lid || v?.jid || '')).trim()
const ownerDigits = () => [...(global.owner || [])].map((v) => String(v).replace(/[^0-9]/g, '')).filter(Boolean)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// JID à utiliser pour expulser un participant : on préfère le numéro
// @s.whatsapp.net quand il est connu, sinon le @lid.
const kickJidOf = (p) => {
  if (typeof p === 'string') return p.trim()
  const phone = p?.phoneNumber
  if (phone && String(phone).includes('@')) return String(phone)
  return rawOf(p)
}

const handler = async (m, {conn, isOwner, isROwner}) => {
  // Le propriétaire contourne tout : seuls les 3 propriétaires globaux
  // peuvent utiliser cette commande, même sans être admin du groupe.
  const senderDigits = digitsOf(m.sender)
  const isAnOwner = isOwner || isROwner || (senderDigits && ownerDigits().includes(senderDigits))
  if (!isAnOwner) return m.reply(`❌ *Cette commande est réservée au propriétaire du bot.*`, m.chat)
  if (!m.isGroup) return m.reply(`❌ *Cette commande ne fonctionne que dans un groupe.*`, m.chat)

  // JIDs du bot, sous toutes leurs formes (numéro et @lid) : le bot est
  // le SEUL à ne pas être expulsé. On ne filtre personne d'autre :
  // ni les propriétaires, ni les admins, ni l'expéditeur.
  const botKeys = new Set(
    [conn.user?.jid, conn.user?.lid, conn.user?.id]
      .filter(Boolean)
      .map((v) => String(v).split('@')[0].replace(/[^0-9]/g, ''))
      .filter(Boolean)
  )
  const isBot = (jid) => {
    const d = digitsOf(jid)
    return (d && botKeys.has(d)) || botKeys.has(String(jid).split('@')[0])
  }

  // 1) Liste COMPLÈTE des participants : on force un rafraîchissement
  //    des métadonnées, puis on fusionne avec les métadonnées en cache,
  //    pour ne rater personne. Déduplication par numéro, en reliant
  //    @lid ↔ numéro quand un même participant apparaît sous les
  //    deux formes.
  const byKey = new Map()
  const lidToPhone = new Map()
  const add = (list) => {
    if (!Array.isArray(list)) return
    for (const p of list) {
      const jid = kickJidOf(p)
      if (!jid || !jid.includes('@')) continue
      if (typeof p === 'object' && p) {
        const lidD = digitsOf(p.id || p.lid || '')
        const phoneD = digitsOf(p.phoneNumber || '')
        if (lidD && phoneD) lidToPhone.set(lidD, phoneD)
      }
      const key = lidToPhone.get(digitsOf(jid)) || digitsOf(jid) || jid
      if (!byKey.has(key)) byKey.set(key, jid)
    }
  }
  let meta = null
  try { meta = await conn.groupMetadata(m.chat, true) } catch (e) {}
  add(meta?.participants)
  if (!meta || !Array.isArray(meta?.participants) || !meta.participants.length) {
    try { meta = await conn.groupMetadata(m.chat) } catch (e) {}
    add(meta?.participants)
  }
  try { add(conn?.chats?.[m.chat]?.metadata?.participants) } catch (e) {}
  try { add(conn?.groupMetadataCache?.[m.chat]?.participants) } catch (e) {}

  // Le bot doit être admin : on ne bloque que si sa fiche est trouvée
  // et dit qu'il ne l'est pas (si la fiche est absente, on essaie
  // quand même et WhatsApp décidera).
  const parts = Array.isArray(meta?.participants) ? meta.participants : []
  const me = parts.find((x) => isBot(kickJidOf(x)))
  const myAdmin = me ? (me.admin === 'admin' || me.admin === 'superadmin') : null
  if (myAdmin === false) return m.reply(`❌ *Je dois être admin du groupe pour supprimer ce groupe.*`, m.chat)

  const targets = [...byKey.values()].filter((jid) => !isBot(jid))
  if (!targets.length) {
    try { await conn.groupLeave(m.chat) } catch (e) {}
    return
  }
  await m.reply(`⏳ *Suppression du groupe en cours…*\n${targets.length} membre(s) à expulser.`, m.chat)

  // 2) UN SEUL appel pour tout le monde, d'un coup.
  let ok = 0
  let failed = []
  const countRes = (res, list) => {
    if (Array.isArray(res)) {
      res.forEach((r, i) => {
        if (String(r?.status || '') === '200') ok++
        else failed.push(r?.jid || list[i])
      })
    } else if (res) {
      ok += list.length
    } else {
      failed.push(...list)
    }
  }
  let res = null
  try { res = await conn.groupParticipantsUpdate(m.chat, targets, 'remove') } catch (e) { res = null }
  countRes(res, targets)

  // 3) Repli : si l'appel unique a échoué pour certains membres, on
  //    continue par lots de 10 jusqu'à ce que tout le monde ait été
  //    traité — on ne s'arrête jamais après un échec. Un échec confirmé
  //    (403 : pas admin pour ce membre, 404 : plus dans le groupe)
  //    est compté comme échec et on passe au lot suivant.
  let remaining = failed
  failed = []
  while (remaining.length) {
    const batch = remaining.slice(0, 10)
    remaining = remaining.slice(10)
    let r = null
    try { r = await conn.groupParticipantsUpdate(m.chat, batch, 'remove') } catch (e) { r = null }
    if (Array.isArray(r)) {
      r.forEach((x, i) => {
        if (String(x?.status || '') === '200') ok++
        else failed.push(x?.jid || batch[i])
      })
    } else if (r) {
      ok += batch.length
    } else {
      failed.push(...batch)
    }
    if (remaining.length) await sleep(800)
  }
  await m.reply(`✅ *Groupe supprimé : ${ok} membre(s) expulsé(s)${failed.length ? `, ${failed.length} échec(s)` : ''}.*\nLe bot quitte le groupe…`, m.chat)
  try { await conn.groupLeave(m.chat) } catch (e) {}
}
handler.help = ['lmi7waya']
handler.tags = ['owner']
handler.command = /^(lmi7waya)$/i
handler.group = true
handler.rowner = true
export default handler
