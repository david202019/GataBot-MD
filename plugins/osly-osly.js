// Lbodiza/bot — comptes du propriétaire (.osly)
// SEULEMENT Instagram @s7_osly. Aucun autre compte (GitHub, YouTube,
// Facebook...) : l'ancien plugin info-cuentas-oficiales.js est désactivé.
let handler = async (m, {conn}) => {
  const text = `💙 *OSLY — COMPTES DU PROPRIÉTAIRE*

👤 Oussama
📸 Instagram : @s7_osly
https://www.instagram.com/s7_osly`
  await conn.sendMessage(m.chat, {text}, {quoted: m})
}
handler.help = ['osly']
handler.tags = ['info']
handler.command = /^(osly|cuentas|cuentasosly)$/i
export default handler
