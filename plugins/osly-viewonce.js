// Lbodiza/bot — voir une photo / vidéo à vue unique (.viewonce)
// Réponds à un message à vue unique avec .viewonce : le bot télécharge
// le média et le renvoie comme une photo / vidéo normale, visible à
// nouveau. Fonctionne aussi pour une photo / vidéo normale citée.
// Image et vidéo sont prises en charge (l'audio à vue unique aussi).
//
// Pourquoi le message ORIGINAL est nécessaire : WhatsApp retire les
// métadonnées de téléchargement (url, directPath, mediaKey) des médias
// à vue unique dans quotedMessage. Télécharger depuis la citation seule
// échoue donc toujours, même si la photo n'a jamais été ouverte.
//
// Déc 2026 — le cache mémoire seul ne suffisait PAS : un redémarrage du
// bot vidait le cache, donc .viewonce échouait même pour une photo
// jamais ouverte. main.js sauvegarde désormais chaque média à vue unique
// dès son arrivée sur le disque (./tmp/viewonce/<id>.bin + .json) :
// .viewonce regarde d'abord ce cache disque (il survit aux redémarrages),
// puis le cache mémoire, puis le message cité. Chaque étape qui échoue
// est consignée dans Termux avec [viewonce] et la raison exacte.
import { downloadContentFromMessage } from '@whiskeysockets/baileys'
import fs from 'fs'
import path from 'path'

const VIEWONCE_DIR = './tmp/viewonce'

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

// Étape 0 — cache disque (sauvé par main.js dès l'arrivée du média).
function readDiskCache(id) {
  try {
    const safe = String(id || '').replace(/[^A-Za-z0-9_-]/g, '_')
    if (!safe) return null
    const bin = path.join(VIEWONCE_DIR, safe + '.bin')
    const metaPath = path.join(VIEWONCE_DIR, safe + '.json')
    if (!fs.existsSync(bin) || !fs.existsSync(metaPath)) return null
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'))
    const buffer = fs.readFileSync(bin)
    if (!buffer?.length) return null
    return {buffer, kind: meta.kind || 'image', caption: meta.caption || ''}
  } catch (e) {
    console.error('[viewonce] lecture du cache disque échouée :', e?.message || e)
    return null
  }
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

  // 0) Cache disque : le bot sauvegarde le média dès son arrivée, donc
  // même après un redémarrage, une photo non ouverte reste récupérable.
  if (quotedId) {
    const disk = readDiskCache(quotedId)
    if (disk) {
      buffer = disk.buffer
      kind = disk.kind
      caption = disk.caption
      console.log('[viewonce] média retrouvé sur le disque : ' + quotedId + ' (' + kind + ')')
    } else {
      console.log('[viewonce] pas de cache disque pour : ' + quotedId)
    }
  }

  // 1) Message ORIGINAL depuis le cache (la bonne source : il contient
  // la clé média et l'URL, que la citation ne contient pas).
  if (!buffer) {
    try {
      const orig = m.getQuotedObj ? m.getQuotedObj() : null
      if (orig?.mediaMessage) {
        const dl = await orig.download?.()
        if (dl && dl.length) {
          buffer = dl
          kind = (orig.mediaType || '').replace(/Message$/, '')
          caption = orig.caption || ''
          console.log('[viewonce] média récupéré via getQuotedObj : ' + quotedId)
        }
      }
    } catch (e) {
      console.error('[viewonce] message original (getQuotedObj) échoué :', e?.message || e)
    }
  }

  // 2) Message ORIGINAL brut depuis global._msgCache.
  if (!buffer && quotedId && global._msgCache?.get) {
    try {
      const raw = global._msgCache.get(quotedId)
      if (!raw) console.log('[viewonce] pas de message dans _msgCache pour : ' + quotedId)
      const got = await downloadFromRaw(raw)
      if (got) {
        buffer = got.buffer
        kind = got.kind
        caption = got.caption
        console.log('[viewonce] média récupéré via _msgCache : ' + quotedId)
      } else if (raw) {
        console.log('[viewonce] _msgCache : message trouvé mais sans média téléchargeable (url/directPath manquants) : ' + quotedId)
      }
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
          console.log('[viewonce] média récupéré via la citation : ' + quotedId)
        }
      } else {
        console.log('[viewonce] citation sans type média (mediaType=' + (mediaType || 'vide') + ') : ' + quotedId)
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
      if (got) {
        buffer = got.buffer
        kind = got.kind
        caption = got.caption
        console.log('[viewonce] média récupéré via déballage manuel : ' + quotedId)
      }
    } catch (e) {
      console.error('[viewonce] déballage manuel échoué :', e?.message || e)
    }
  }

  if (!buffer || !buffer.length || !kind) {
    console.log('[viewonce] échec total pour : ' + quotedId + ' (disque + getQuotedObj + _msgCache + citation + déballage manuel)')
    return conn.sendMessage(m.chat, {text: `❌ *Impossible de récupérer ce média.*\n\nIl a peut-être déjà été vu ou il a expiré — une photo à vue unique disparaît dès qu'elle est ouverte.\n\nSi la photo n'a PAS été ouverte : envoie une NOUVELLE photo à vue unique pendant que le bot est en ligne, puis réponds avec ${p}viewonce sans l'ouvrir. Le bot la sauvegarde dès son arrivée, même s'il redémarre après.`}, {quoted: m})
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
