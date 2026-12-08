// Lbodiza/bot — .play : téléchargeur universel (déc. 2026)
// .play <lien> : colle n'importe quel lien vidéo après la commande,
// le bot détecte la plateforme et envoie la vidéo.
//   YouTube (youtube.com, youtu.be, shorts) -> vidéo (.ytmp4)
//   Instagram (instagram.com, /p/ ou /reel/) -> .insta
//   Facebook (facebook.com, fb.watch) -> .facebk
//   TikTok (tiktok.com, vm.tiktok.com, vt.tiktok.com) -> .tiktok
// Sans lien (juste du texte) : recherche YouTube et envoie la vidéo.
// Aucune inscription n'est demandée.
// Le téléchargement lui-même est délégué aux plugins existants
// (descargas-ytv.js, descargas-ig.js, descargas-facebook.js,
// descargas-tiktok.js) : un seul code de téléchargement par plateforme,
// avec toutes leurs solutions de repli déjà en place.
let handler = async (m, {conn, args, text, usedPrefix, command}) => {
  const p = usedPrefix || '.'
  const raw = ((args && args.length ? args.join(' ') : '') || text || '').trim()
  if (!raw) {
    return conn.sendMessage(m.chat, {text: `🎵 *Lbodiza/bot — .play*\n\nColle un lien vidéo après la commande :\n${p}play <lien>\n\nPlateformes supportées : YouTube, Instagram, Facebook, TikTok.\nExemples :\n${p}play https://youtu.be/xxxxxxxxxxx\n${p}play https://www.instagram.com/reel/xxxxxxxxxxx/\n${p}play https://vm.tiktok.com/xxxxxxxx/\n\nTu peux aussi écrire juste un titre, je cherche la vidéo sur YouTube :\n${p}play <titre de la vidéo>`}, {quoted: m})
  }
  const urlMatch = raw.match(/https?:\/\/[^\s]+/i)
  let url = urlMatch ? urlMatch[0].replace(/[).,]+$/, '') : raw
  let target = null
  let cmd = null
  if (/youtu\.?be|youtube\.com/i.test(url)) {
    target = './descargas-ytv.js'
    cmd = 'ytmp4'
  } else if (/instagram\.com/i.test(url)) {
    target = './descargas-ig.js'
    cmd = 'insta'
  } else if (/facebook\.com|fb\.watch|fb\.com/i.test(url)) {
    target = './descargas-facebook.js'
    cmd = 'facebk'
  } else if (/tiktok\.com/i.test(url)) {
    target = './descargas-tiktok.js'
    cmd = 'tiktok'
  } else if (/^https?:\/\//i.test(url)) {
    return conn.sendMessage(m.chat, {text: `❌ Je ne reconnais pas ce lien.\n\n.play supporte : YouTube, Instagram, Facebook et TikTok.\nExemple : ${p}play https://youtu.be/xxxxxxxxxxx`}, {quoted: m})
  } else {
    // Pas un lien : recherche YouTube avec le texte donné.
    url = raw
    target = './descargas-ytv.js'
    cmd = 'ytmp4'
  }
  try {
    const mod = await import(target)
    const fn = mod.default || mod
    await fn(m, {conn, args: [url], text: url, command: cmd, usedPrefix: p})
  } catch (e) {
    console.log(`[play] erreur (${cmd} ${url}) :`, e && e.message ? e.message : e)
    await conn.sendMessage(m.chat, {text: `❌ Impossible de télécharger cette vidéo pour le moment. Réessaie dans quelques instants, ou essaie la commande directe : ${p}${cmd} ${url}`}, {quoted: m})
  }
}
handler.help = ['play <lien>']
handler.tags = ['downloader']
handler.command = /^(play)$/i
export default handler
