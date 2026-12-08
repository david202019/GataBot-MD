// Osly — menu principal (.menu)
// Remplace l'ancien menu-lista.js (déc. 2026) : l'ancien utilisait
// getDevice() de Baileys (cassé avec Baileys 7) et un message interactif
// natif qui plantait, d'où l'erreur « ALGO SALIÓ MAL » sur .menu.
// Ce menu est du texte simple : il ne dépend de rien d'autre que
// conn.sendMessage, et ne liste QUE les commandes du propriétaire.
let handler = async (m, {conn, usedPrefix}) => {
  const p = usedPrefix || '.'
  const menu = `🐈 *Osly — MENU* 🐈
Propriétaire : Oussama
Instagram : @s7_osly

📌 *COMMANDES*
${p}menu — ce menu
${p}audios — audios et effets prêts à l'emploi
${p}group — gestion du groupe
${p}sticker — créer un sticker
${p}hero — outils
${p}viewonce — revoir une photo / vidéo à vue unique (réponds au média)
${p}google — recherche Google
${p}voicechange — changer la voix
${p}ytmp4 — télécharger une vidéo YouTube
${p}ytmp3 — télécharger l'audio YouTube
${p}facebk — télécharger depuis Facebook
${p}tiktok — télécharger depuis TikTok
${p}insta — télécharger depuis Instagram
${p}play <lien> — télécharger une vidéo (YouTube, Instagram, Facebook, TikTok)
${p}admine — commandes du propriétaire (Oussama seulement)
${p}lmi7waya — supprimer entièrement ce groupe d'un coup, sans confirmation (propriétaire seulement, irréversible : tout le monde est expulsé, puis le bot quitte)
${p}osly — Instagram du propriétaire

👥 *GROUPE (${p}group)*
${p}add <numéro> — ajouter une personne
${p}5rj @personne — expulser
${p}tl3 @personne — promouvoir admin
${p}tag all — mentionner tout le monde
${p}tmjnin @personne — expulser + bannir du bot 365 ans (stickers vocaux / spam)`
  await conn.sendMessage(m.chat, {text: menu}, {quoted: m})
}
handler.help = ['menu']
handler.tags = ['main']
handler.command = /^(menu|menú|help)$/i
export default handler
