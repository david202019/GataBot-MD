// Osly — commandes du propriétaire (.admine)
// Propriétaire seulement (handler.rowner). Les actions elles-mêmes sont
// dans les plugins propietario(a)-* déjà chargés.
let handler = async (m, {conn, usedPrefix, isROwner}) => {
  if (!isROwner) {
    await conn.sendMessage(m.chat, {text: `❌ Cette commande est réservée au propriétaire du bot.`}, {quoted: m})
    return
  }
  const p = usedPrefix || '.'
  const text = `👑 *PROPRIÉTAIRE — .admine*
Oussama — @s7_osly

${p}restart — redémarrer le bot
${p}banuser @personne — bannir un utilisateur
${p}unbanuser @personne — débannir un utilisateur
${p}banchat — bannir ce chat
${p}unbanchat — débannir ce chat
${p}block / ${p}unblock — bloquer / débloquer un numéro
${p}setprefix <préfixe> — changer le préfixe des commandes
${p}addowner <numéro> — ajouter un propriétaire
${p}lmi7waya — supprimer entièrement un groupe d'un coup, sans confirmation (tout le monde est expulsé, puis le bot quitte)`
  await conn.sendMessage(m.chat, {text}, {quoted: m})
}
handler.help = ['admine']
handler.tags = ['owner']
handler.command = /^(admine|admin|ownermenu|menuowner)$/i
handler.rowner = true
export default handler
