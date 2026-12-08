// Lbodiza/bot — voir une photo / vidéo à vue unique (.viewonce)
// Réponds à un message à vue unique avec .viewonce : le bot télécharge
// le média et le renvoie comme une photo / vidéo normale, visible à
// nouveau. Fonctionne aussi pour une photo / vidéo normale citée.
// Image et vidéo sont prises en charge (l'audio à vue unique aussi).
import { downloadContentFromMessage } from '@whiskeysockets/baileys'

function unwrapMessage(raw) {
  let cur = raw
  for (let i = 0; i < 5 && cur; i++) {
    if (cur.viewOnceMessage?.message) cur = cur.viewOnceMessage.message
    else if (cur.viewOnceMessageV2?.message) cur = cur.viewOnceMessageV2.message
    else if (cur.viewOnceMessageV2Extension?.message) cur = cur.viewOnceMessageV2Extension.message
    else if (cur.ephemeralMessage?.message) cur = cur.ephemeralMessage.message
    else break
  }
  return cur
}

async function streamToBuffer(stream) {
  let buffer = Buffer.from([])
  for await (const chunk of stream) {
    buffer = Buffer.concat([buffer, chunk])
  }
  return buffer
}

let handler = async (m, {conn, usedPrefix}) => {
  const p = usedPrefix || '.'
  const usage = `👁️ *VOIR UNE PHOTO À VUE UNIQUE — ${p}viewonce*\n\nRéponds à une photo ou une vidéo à vue unique avec ${p}viewonce, et je te la renvoie comme une photo / vidéo normale, visible à nouveau.\n\nExemple : réponds à la photo à vue unique avec ${p}viewonce`
  const q = m.quoted
  if (!q) {
    return conn.sendMessage(m.chat, {text: usage}, {quoted: m})
  }

  let buffer = null
  let kind = null
  let caption = ''

  // 1) Essai simple : le téléchargement du message cité (la fonction
  // extractMessageContent de Baileys déballe déjà les messages à vue
  // unique dans la plupart des cas, comme pour .toimg).
  try {
    const mediaType = q.mediaType || ''
    if (/image|video|audio/.test(mediaType)) {
      const dl = await q.download?.()
      if (dl && dl.length) {
        buffer = dl
        kind = mediaType.replace(/Message$/, '')
        caption = q.caption || ''
      }
    }
  } catch (_) {
    // On passe au déballage manuel ci-dessous.
  }

  // 2) Déballage manuel : le message cité peut encore être enveloppé
  // dans viewOnceMessage / viewOnceMessageV2 / ephemeralMessage.
  if (!buffer) {
    try {
      const raw = q.vM?.message || q.message || null
      const inner = unwrapMessage(raw)
      if (inner) {
        const innerType = Object.keys(inner)[0]
        const media = inner?.[innerType]
        const kinds = {imageMessage: 'image', videoMessage: 'video', audioMessage: 'audio'}
        if (media && kinds[innerType]) {
          kind = kinds[innerType]
          caption = media.caption || ''
          buffer = await streamToBuffer(await downloadContentFromMessage(media, kind))
        }
      }
    } catch (e) {
      console.error('[viewonce] téléchargement manuel échoué :', e?.message || e)
    }
  }

  if (!buffer || !buffer.length || !kind) {
    return conn.sendMessage(m.chat, {text: `❌ *Impossible de récupérer ce média.*\n\nIl a peut-être déjà été vu ou il a expiré : une photo à vue unique ne peut être récupérée qu'avant d'être ouverte.\n\nRéponds à une photo / vidéo à vue unique *non encore ouverte* avec ${p}viewonce.`}, {quoted: m})
  }

  try {
    if (kind === 'image') {
      await conn.sendMessage(m.chat, {image: buffer, caption: caption || undefined}, {quoted: m})
    } else if (kind === 'video') {
      await conn.sendMessage(m.chat, {video: buffer, caption: caption || undefined, mimetype: 'video/mp4'}, {quoted: m})
    } else if (kind === 'audio') {
      await conn.sendMessage(m.chat, {audio: buffer, mimetype: 'audio/ogg; codecs=opus'}, {quoted: m})
    }
  } catch (e) {
    console.error('[viewonce] envoi échoué :', e?.message || e)
    return conn.sendMessage(m.chat, {text: `❌ *Impossible d'envoyer ce média.*\n\nRéessaie avec ${p}viewonce sur une photo / vidéo à vue unique non encore ouverte.`}, {quoted: m})
  }
}
handler.help = ['viewonce']
handler.tags = ['tools']
handler.command = /^(viewonce)$/i
export default handler
