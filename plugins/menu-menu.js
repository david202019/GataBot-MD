// Lbodiza/bot — menu complet (.menucompleto / .allmenu)
// Même contenu que .menu : seules les commandes du propriétaire.
// Remplace l'ancien menu-menu.js (déc. 2026) qui listait les menus des
// plugins désactivés (téléchargements, jeux, RPG, +18, maker...).
let handler = async (m, {conn, usedPrefix}) => {
  const p = usedPrefix || '.'
  const menu = `🐈 *Lbodiza/bot — MENU* 🐈
Propriétaire : Oussama
Instagram : @s7_osly

📌 *COMMANDES*
${p}menu — ce menu
${p}audios — audios et effets prêts à l'emploi
${p}group — gestion du groupe
${p}sticker — créer un sticker
${p}hero — outils
${p}google — recherche Google
${p}voicechange — changer la voix
${p}ytmp4 — télécharger une vidéo YouTube
${p}ytmp3 — télécharger l'audio YouTube
${p}facebk — télécharger depuis Facebook
${p}tiktok — télécharger depuis TikTok
${p}insta — télécharger depuis Instagram
${p}admine — commandes du propriétaire (Oussama seulement)
${p}osly — Instagram du propriétaire

👥 *GROUPE (${p}group)*
${p}add <numéro> — ajouter une personne
${p}5rj @personne — expulser
${p}tl3 @personne — promouvoir admin
${p}tag all — mentionner tout le monde`
  await conn.sendMessage(m.chat, {text: menu}, {quoted: m})
}
handler.help = ['menucompleto', 'allmenu']
handler.tags = ['main']
handler.command = /^(menucompleto|allmenu)$/i
export default handler
