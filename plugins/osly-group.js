// Osly — gestion du groupe (.group)
// Liste les sous-commandes de groupe du propriétaire. Les actions elles-mêmes
// sont dans les plugins grupo-add / grupo-kick / grupo-promote / grupo-tagall
// (avec les alias .5rj pour expulser et .tl3 pour promouvoir).
let handler = async (m, {conn, usedPrefix}) => {
  const p = usedPrefix || '.'
  const text = `👥 *GROUPE — GESTION*

${p}add <numéro> — ajouter une personne au groupe
Exemple : ${p}add 212612345678

${p}5rj @personne — expulser une personne du groupe
(ou ${p}kick)

${p}tl3 @personne — promouvoir une personne en admin
(ou ${p}promote)

${p}tag all — mentionner tous les membres du groupe
(ou ${p}tagall)

${p}tmjnin @personne — expulser + bannir du bot pendant 365 ans
(stickers vocaux / spam qui dérangent les membres)
(ou réponds à son message avec ${p}tmjnin)

⚠️ Ces commandes ne fonctionnent que dans un groupe, et seulement si tu es admin et si le bot est admin.`
  await conn.sendMessage(m.chat, {text}, {quoted: m})
}
handler.help = ['group']
handler.tags = ['group']
handler.command = /^(group|groupe|grupomenu|menugrupo)$/i
export default handler
