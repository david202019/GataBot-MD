// Lbodiza/bot — changer la voix (.voicechange / .voice change)
// Les effets eux-mêmes sont dans audio-efectos.js (réactivé) : il faut
// répondre à un message vocal / audio avec l'effet voulu. Ce plugin
// explique comment faire — il ne traite pas l'audio lui-même.
let handler = async (m, {conn, usedPrefix}) => {
  const p = usedPrefix || '.'
  const text = `🎧 *CHANGER LA VOIX — .voicechange*

Réponds à un message vocal ou à un audio avec l'un de ces effets :

${p}bass — graves
${p}blown — saturé
${p}deep — grave profond
${p}earrape — volume très fort
${p}fast — rapide
${p}nightcore — nightcore
${p}reverse — inversé
${p}robot — robot
${p}slow — lent
${p}tupai — chipmunk

Exemple : réponds à un audio avec ${p}slow`
  await conn.sendMessage(m.chat, {text}, {quoted: m})
}
handler.help = ['voicechange']
handler.tags = ['audio']
handler.command = /^(voicechange|voice)$/i
export default handler
