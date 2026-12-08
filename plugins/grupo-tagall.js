// Lbodiza/bot — mentionner tout le monde / compteur (.tag / .contador)
// Déc 2026 : tout en français + @lid. Baileys 7 renvoie les participants
// avec id=@lid et phoneNumber=numéro : on utilise phoneNumber || id || lid
// (l'ancien code faisait mem.id.split('@') et plantait si id manquait).
const pidOf = (mem) => {
  if (typeof mem === 'string') return mem
  return String(mem?.phoneNumber || mem?.id || mem?.lid || mem?.jid || '')
}

let handler = async (m, {isOwner, isAdmin, conn, text, participants, args, command}) => {
  if (!(isAdmin || isOwner)) {
    global.dfail('admin', m, conn)
    throw false
  }
  const list = Array.isArray(participants) ? participants : []
  const jids = list.map(pidOf).filter(Boolean)

  if (command == 'tagall' || command == 'invocar' || command == 'todos' || command == 'invocación' || command == 'invocacion') {
    let pesan = args.join` `
    let oi = `ღ *MENTIONNER TOUT LE MONDE* ${pesan}`
    let teks = `╭━〔 *MENTIONNER TOUT LE MONDE* 〕━⬣\n\n${oi}\n\n`
    for (let j of jids) {
      teks += `┃⊹ @${j.split('@')[0]}\n`
    }
    teks += '┃\n'
    teks += `┃ ${wm}\n`
    teks += `╰━━━━━[ *𓃠 ${vs}* ]━━━━━⬣`
    conn.sendMessage(m.chat, {text: teks, mentions: jids})
  }

  if (command == 'contador') {
    let memberData = jids.map((userId) => {
      let userData = global.db.data.users[userId] || {}
      let msgCount = userData.mensaje && userData.mensaje[m.chat] ? userData.mensaje[m.chat] : 0
      return {id: userId, messages: msgCount}
    })
    memberData.sort((a, b) => b.messages - a.messages)
    let activeCount = memberData.filter((mem) => mem.messages > 0).length
    let inactiveCount = memberData.filter((mem) => mem.messages === 0).length

    let teks = `╭━〔 *MENTIONNER TOUT LE MONDE* 〕━⬣\n\n*📊 Activité du groupe 📊*\n\n`
    teks += `┃ Groupe : ${await conn.getName(m.chat)}\n`
    teks += `┃ Total de membres : ${list.length}\n`
    teks += `┃ Membres actifs : ${activeCount}\n`
    teks += `┃ Membres inactifs : ${inactiveCount}\n\n`
    teks += '┃ Liste des membres :\n'

    for (let mem of memberData) {
      teks += `┃⊹ @${mem.id.split('@')[0]} - Messages : ${mem.messages}\n`
    }
    teks += '┃\n'
    teks += `┃ ${wm}\n`
    teks += `╰━━━━━[ *𓃠 ${vs}* ]━━━━━⬣`
    conn.sendMessage(m.chat, {text: teks, mentions: memberData.map((a) => a.id)}, {quoted: m})
  }
}
handler.command = /^(tagall|tag|invocar|invocacion|todos|invocación|contador)$/i
handler.admin = true
handler.group = true
handler.botAdmin = true
export default handler
