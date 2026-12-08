// Lbodiza/bot — fin de l'inscription (déc. 2026)
// L'inscription / vérification a été supprimée : aucune commande ne
// demande plus d'être inscrit. Si quelqu'un tape .register, .verify,
// #verify ou un ancien alias, il reçoit juste ce message en français,
// au lieu de l'ancien blocage « VOUS DEVEZ ÊTRE ENREGISTRÉ ».
// Le vrai plugin de vérification (rpg-verificar.js) n'est de toute
// façon pas chargé en mode léger, donc ceci est la seule réponse.
let handler = async (m, {conn, usedPrefix}) => {
  const p = usedPrefix || '.'
  await conn.sendMessage(m.chat, {text: `✅ *Plus besoin de t'inscrire !*\n\nL'inscription a été supprimée sur Lbodiza/bot : toutes les commandes fonctionnent directement, sans #verify.\n\nEssaie par exemple :\n${p}insta <lien Instagram>\n${p}play <lien vidéo>\n${p}menu`}, {quoted: m})
}
handler.help = ['register', 'verify']
handler.tags = ['main']
handler.command = /^(register|verify|verificar|reg|registrar)$/i
export default handler
