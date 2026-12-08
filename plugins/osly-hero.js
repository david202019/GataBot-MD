// Lbodiza/bot — outils (.hero)
// Menu des outils gardés par le propriétaire. Les outils eux-mêmes sont
// dans les plugins herramientas-* / convertidor-* déjà chargés.
let handler = async (m, {conn, usedPrefix}) => {
  const p = usedPrefix || '.'
  const text = `🛠️ *OUTILS — .hero*

${p}qr <texte> — créer un code QR
${p}translate <texte> — traduire un texte
${p}calc <calcul> — calculatrice (ex : ${p}calc 2+2)
${p}toimg — convertir un sticker en image (réponds à un sticker)
${p}tomp3 — convertir une vidéo / un audio en MP3
${p}tts <texte> — convertir un texte en voix
${p}tourl — convertir une image en lien
${p}viewonce — revoir une photo / vidéo à vue unique (réponds au média)
${p}google <texte> — recherche Google
${p}play <lien> — télécharger une vidéo (YouTube, Instagram, Facebook, TikTok)

Tape ${p}menu pour revenir au menu principal.`
  await conn.sendMessage(m.chat, {text}, {quoted: m})
}
handler.help = ['hero']
handler.tags = ['tools']
handler.command = /^(hero|herramientas|herramientasmenu)$/i
export default handler
