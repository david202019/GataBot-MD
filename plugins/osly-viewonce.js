// Lbodiza/bot — voir une photo / vidéo à vue unique (.viewonce)
// Réponds à un message à vue unique avec .viewonce : le bot télécharge
// le média et le renvoie comme une photo / vidéo normale, visible à
// nouveau. Fonctionne aussi pour une photo / vidéo normale citée.
// Image et vidéo sont prises en charge (l'audio à vue unique aussi).
//
// Pourquoi le message ORIGINAL est nécessaire (Dec 2026) : WhatsApp
// retire les métadonnées de téléchargement (url, directPath, mediaKey)
// des médias à vue unique dans quotedMessage. Télécharger depuis la
// citation seule échoue donc toujours, même si la photo n'a jamais été
// ouverte. Le bot met désormais en cache chaque message reçu
// (lib/simple.js, global._msgCache + conn.chats) : .viewonce retrouve
// le message original par son id et télécharge depuis celui-ci.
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

// Télécharge le média d'un message brut (WebMessageInfo) déjà déballé.
async function downloadFromRaw(rawMsg) {
  if (!rawMsg) return null
  const inner = unwrapMessage(rawMsg.message || rawMsg)
  if (!inner) return null
  const innerType = Object.keys(inner)[0]
  const media = inner?.[innerType]
  const kinds = {imageMessage: 'image', videoMessage: 'video', audioMessage: 'audio'}
  if (!media || !kinds[innerType]) return null
  if (!media.url && !media.directPath) return null
  const buffer = await streamToBuffer(await downloadContentFromMessage(media, kinds[innerType]))
  if (!buffer?.length) return null
  return {buffer, kind: kinds[innerType], caption: media.caption || ''}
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
  const quotedId = q.id || ''

  // 1) Message ORIGINAL depuis le cache (la bonne source : il contient
  // la clé média et l'URL, que la citation ne contient pas).
  try {
    const orig = m.getQuotedObj ? m.getQuotedObj() : null
    if (orig?.mediaMessage) {
      const dl = await orig.download?.()
      if (dl && dl.length) {
        buffer = dl
        kind = (orig.mediaType || '').replace(/Message$/, '')
        caption = orig.caption || ''
      }
    }
  } catch (e) {
    console.error('[viewonce] message original (getQuotedObj) échoué :', e?.message || e)
  }

  // 2) Message ORIGINAL brut depuis global._msgCache.
  if (!buffer && quotedId && global._msgCache?.get) {
    try {
      const raw = global._msgCache.get(quotedId)
      const got = await downloadFromRaw(raw)
      if (got) { buffer = got.buffer; kind = got.kind; caption = got.caption }
    } catch (e) {
      console.error('[viewonce] message original (cache) échoué :', e?.message || e)
    }
  }

  // 3) Essai simple : le téléchargement du message cité (fonctionne
  // pour les médias normaux, dont la citation garde les métadonnées).
  if (!buffer) {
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
    } catch (e) {
      console.error('[viewonce] téléchargement cité échoué :', e?.message || e)
    }
  }

  // 4) Déballage manuel de la citation.
  if (!buffer) {
    try {
      const raw = q.vM?.message || q.message || null
      const got = await downloadFromRaw({message: raw})
      if (got) { buffer = got.buffer; kind = got.kind; caption = got.caption }
    } catch (e) {
      console.error('[viewonce] déballage manuel échoué :', e?.message || e)
    }
  }

  if (!buffer || !buffer.length || !kind) {
    return conn.sendMessage(m.chat, {text: `❌ *Impossible de récupérer ce média.*\n\nIl a peut-être déjà été vu ou il a expiré, ou le bot n'était pas en ligne quand il a été envoyé : une photo à vue unique ne peut être récupérée qu'avant d'être ouverte, et seulement si le bot l'a reçue.\n\nRéponds à une photo / vidéo à vue unique *non encore ouverte* avec ${p}viewonce, sans redémarrer le bot entre-temps.`}, {quoted: m})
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
