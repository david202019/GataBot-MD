// Osly — osly-download.js : téléchargeur refait (déc. 2026)
// Remplace descargas-ytv.js / descargas-yta.js / descargas-ig.js /
// descargas-facebook.js / descargas-tiktok.js, désactivés dans main.js
// (LIGHT_ENABLED_FILES) : le handler exécute TOUS les plugins qui
// correspondent à une commande, donc les anciens ne doivent plus être
// chargés, sinon leurs erreurs s'afficheraient aussi.
//
// Pourquoi les anciens échouaient :
// - YouTube : @hiudyy/ytdl (0.2.3) repose sur ytdl-core 4.11.5, non maintenu
//   depuis juillet 2023. YouTube a changé sa façon de servir les vidéos
//   (SABR, po_token) : ytmp4() lève une exception sur presque tous les
//   liens, y compris les liens courts youtu.be avec ?si=.
//   Nouveau : @distube/ytdl-core v5 (maintenu, déc. 2026), qui lit
//   directement les formats de YouTube, avec repli @hiudyy/ytdl puis
//   ancien plugin en dernier recours.
// - Instagram : les API gratuites du vieux plugin sont mortes
//   (api.siputzx.my.id 404, api.delirius.store injoignable,
//   api.dorratz.com 404) et api.cobalt.tools exige désormais un jeton
//   JWT (error.api.auth.jwt.missing). Nouveau : plusieurs API libres
//   essayées en parallèle, puis l'ancien plugin en dernier recours
//   (ses services à clé betabotz / lolhuman restent intacts, le fichier
//   n'est pas modifié, donc les clés ne sont pas perdues).
// - TikTok / Facebook : API tikwm + API libres, puis ancien plugin.
//
// Toutes les réponses sont en français, sans inscription, marque Osly.
// Les liens sont nettoyés : ?si=, ?igsh, ?utm_*, ?avpt, ?fbclid, etc. sont
// retirés ; youtu.be, /shorts/, /p/, /reel/ sont normalisés.
import fetch from 'node-fetch'
import yts from 'yt-search'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { pipeline } from 'stream/promises'
import { spawn } from 'child_process'
import { createRequire } from 'module'
const require = createRequire(import.meta.url)

const LIMIT_VIDEO = 450 * 1024 * 1024 // 450 Mo, comme avant
const LIMIT_AUDIO = 700 * 1024 * 1024 // 700 Mo, comme avant
const LIMIT_BUFFER = 250 * 1024 * 1024 // au-delà, on n'envoie pas de Buffer
const UA = { 'User-Agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36' }
const TRACKING_PARAMS = ['si', 'igsh', 'igshid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'avpt', 'knvt', 'fbclid', 'fb_action_ids', 'fb_source', 'share_source', 'igshid']

// ---------- nettoyage des liens ----------
function cleanYouTubeUrl(raw) {
  try {
    const u = new URL(raw)
    const host = u.hostname.replace(/^www\./, '')
    let id = ''
    if (host === 'youtu.be') id = u.pathname.split('/').filter(Boolean)[0] || ''
    else if (host.endsWith('youtube.com') || host.endsWith('youtube-nocookie.com')) {
      if (u.pathname.startsWith('/shorts/') || u.pathname.startsWith('/live/') || u.pathname.startsWith('/embed/')) id = u.pathname.split('/')[2] || ''
      else id = u.searchParams.get('v') || ''
    }
    if (!id || !/^[A-Za-z0-9_-]{6,}$/.test(id)) return null
    return 'https://www.youtube.com/watch?v=' + id
  } catch { return null }
}

function cleanInstagramUrl(raw) {
  try {
    const u = new URL(raw)
    if (!/instagram\.com$/i.test(u.hostname)) return null
    const parts = u.pathname.split('/').filter(Boolean)
    if (parts.length < 2) return null
    if (!['p', 'reel', 'reels', 'tv'].includes(parts[0].toLowerCase())) return null
    return 'https://www.instagram.com/' + parts[0] + '/' + parts[1] + '/'
  } catch { return null }
}

function cleanGenericUrl(raw) {
  try {
    const u = new URL(raw)
    for (const k of [...u.searchParams.keys()]) {
      if (TRACKING_PARAMS.includes(k.toLowerCase()) || k.toLowerCase().startsWith('utm_')) u.searchParams.delete(k)
    }
    return u.toString()
  } catch { return raw }
}

// ---------- petites aides réseau ----------
async function fetchJson(url, timeoutMs = 15000) {
  try {
    const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(timeoutMs) })
    if (!res.ok) return null
    return await res.json().catch(() => null)
  } catch { return null }
}

async function headSize(url) {
  try {
    const res = await fetch(url, { method: 'HEAD', headers: UA, signal: AbortSignal.timeout(15000) })
    return parseInt(res.headers.get('content-length') || '0', 10) || 0
  } catch { return 0 }
}

// Cherche des URLs de médias dans n'importe quelle réponse JSON.
function collectMediaUrls(json) {
  const videos = []
  const images = []
  const seen = new Set()
  const walk = (v) => {
    if (typeof v === 'string') {
      const s = v.trim()
      if (/^https?:\/\/\S+\.(mp4|m4v|mov|webm)(\?|#|$)/i.test(s) && !seen.has(s)) { seen.add(s); videos.push(s) }
      else if (/^https?:\/\/\S+\.(jpe?g|png|webp)(\?|#|$)/i.test(s) && !seen.has(s)) { seen.add(s); images.push(s) }
      return
    }
    if (Array.isArray(v)) { for (const x of v) walk(x); return }
    if (v && typeof v === 'object') { for (const k of Object.keys(v)) walk(v[k]) }
  }
  walk(json)
  return { videos, images }
}

async function downloadToFile(url, ext) {
  const file = path.join(os.tmpdir(), 'osly-dl-' + Date.now() + '-' + Math.floor(Math.random() * 1e6) + ext)
  const res = await fetch(url, { headers: UA, signal: AbortSignal.timeout(120000) })
  if (!res.ok || !res.body) throw new Error('HTTP ' + res.status)
  await pipeline(res.body, fs.createWriteStream(file))
  return file
}

function rmFile(f) { try { if (f) fs.unlinkSync(f) } catch {} }

// ---------- envoi WhatsApp ----------
async function sendVideo(conn, m, { url, file, title }) {
  const caption = '🎬 ' + (title || 'Vidéo') + '\n\nOsly'
  const fileName = (title || 'video').replace(/[\\/:*?"<>|]/g, '').slice(0, 150) + '.mp4'
  if (url) {
    const size = await headSize(url)
    if (!size || size <= LIMIT_VIDEO) {
      await conn.sendMessage(m.chat, { video: { url }, caption, fileName, mimetype: 'video/mp4' }, { quoted: m })
      return true
    }
    return false // trop lourd
  }
  if (file) {
    const buf = fs.readFileSync(file)
    if (buf.length > LIMIT_BUFFER) return false
    await conn.sendMessage(m.chat, { video: buf, caption, fileName, mimetype: 'video/mp4' }, { quoted: m })
    return true
  }
  return false
}

async function sendAudio(conn, m, { url, file, title }) {
  const fileName = (title || 'audio').replace(/[\\/:*?"<>|]/g, '').slice(0, 150) + '.mp3'
  if (url) {
    const size = await headSize(url)
    if (!size || size <= LIMIT_AUDIO) {
      await conn.sendMessage(m.chat, { audio: { url }, mimetype: 'audio/mpeg', fileName }, { quoted: m })
      return true
    }
    return false
  }
  if (file) {
    const buf = fs.readFileSync(file)
    if (buf.length > LIMIT_BUFFER) return false
    await conn.sendMessage(m.chat, { audio: buf, mimetype: 'audio/mpeg', fileName }, { quoted: m })
    return true
  }
  return false
}

// ---------- YouTube via @distube/ytdl-core v5 ----------
function fmtInfo(f) {
  const mime = String(f.mimeType || f.mime_type || '')
  return {
    hasVideo: !!(f.hasVideo ?? f.has_video ?? /video/.test(mime)),
    hasAudio: !!(f.hasAudio ?? f.has_audio ?? /audio/.test(mime)),
    url: f.url || null,
    height: f.height || parseInt(String(f.qualityLabel || '').replace(/\D/g, ''), 10) || 0,
    isMp4: /mp4/i.test(mime) || /mp4/i.test(String(f.container || '')),
    size: parseInt(String(f.contentLength || f.content_length || '0'), 10) || 0,
    raw: f
  }
}

async function ytViaDistube(target, audioOnly) {
  const mod = await import('@distube/ytdl-core')
  const Ytdl = mod.Ytdl
  if (!Ytdl) throw new Error('Ytdl introuvable')
  const yt = new Ytdl()
  const info = await Promise.race([
    yt.getInfo(target),
    new Promise((_, rej) => setTimeout(() => rej(new Error('timeout getInfo')), 60000))
  ])
  const title = info?.videoDetails?.title || info?.title || 'Vidéo YouTube'
  const formats = (info?.formats || []).map(fmtInfo)
  if (audioOnly) {
    const aud = formats.filter((f) => f.hasAudio && !f.hasVideo && f.url).sort((a, b) => ((b.isMp4 ? 1 : 0) - (a.isMp4 ? 1 : 0)) || ((b.size || 0) - (a.size || 0)))
    if (aud[0]) return { url: aud[0].url, title }
    const anyAud = formats.filter((f) => f.hasAudio && !f.hasVideo)
    if (anyAud[0]) {
      const file = path.join(os.tmpdir(), 'osly-aud-' + Date.now() + '.m4a')
      const stream = yt.download(info, { format: anyAud[0].raw })
      await pipeline(stream, fs.createWriteStream(file))
      return { file, title }
    }
    throw new Error('aucun format audio')
  }
  // Vidéo : d'abord un format progressif (vidéo+audio) mp4 avec URL directe.
  const prog = formats
    .filter((f) => f.hasVideo && f.hasAudio && f.url && f.isMp4 && f.height <= 720)
    .sort((a, b) => b.height - a.height)
  if (prog[0]) return { url: prog[0].url, title }
  const progAny = formats.filter((f) => f.hasVideo && f.hasAudio && f.url).sort((a, b) => b.height - a.height)
  if (progAny[0]) return { url: progAny[0].url, title }
  // Sinon : télécharger le meilleur format combiné, puis fusionner si besoin.
  const combined = formats.filter((f) => f.hasVideo && f.hasAudio).sort((a, b) => b.height - a.height)
  if (combined[0]) {
    const file = path.join(os.tmpdir(), 'osly-vid-' + Date.now() + '.mp4')
    const stream = yt.download(info, { format: combined[0].raw })
    await pipeline(stream, fs.createWriteStream(file))
    return { file, title }
  }
  // Qualité plafonnée à 720p mp4 : YouTube ne sert plus de format progressif,
  // donc vidéo et audio sont téléchargés séparément puis fusionnés. Sans
  // plafond, le code prenait la 2160p (500 Mo) : trop longue à télécharger
  // sur un téléphone, trop lourde pour WhatsApp, et la fusion échouait.
  const vidMp4 = formats.filter((f) => f.hasVideo && !f.hasAudio && f.isMp4 && f.height <= 720).sort((a, b) => b.height - a.height)
  const vid720 = formats.filter((f) => f.hasVideo && !f.hasAudio && f.height <= 720).sort((a, b) => b.height - a.height)
  const vidSmall = formats.filter((f) => f.hasVideo && !f.hasAudio).sort((a, b) => a.height - b.height)
  const vidOnly = vidMp4[0] ? [vidMp4[0]] : vid720[0] ? [vid720[0]] : vidSmall[0] ? [vidSmall[0]] : []
  const audOnly = formats.filter((f) => f.hasAudio && !f.hasVideo).sort((a, b) => ((b.isMp4 ? 1 : 0) - (a.isMp4 ? 1 : 0)) || ((b.size || 0) - (a.size || 0)))
  if (vidOnly[0] && audOnly[0]) {
    const vFile = path.join(os.tmpdir(), 'osly-v-' + Date.now() + '.mp4')
    const aFile = path.join(os.tmpdir(), 'osly-a-' + Date.now() + '.m4a')
    const outFile = path.join(os.tmpdir(), 'osly-out-' + Date.now() + '.mp4')
    await pipeline(yt.download(info, { format: vidOnly[0].raw }), fs.createWriteStream(vFile))
    await pipeline(yt.download(info, { format: audOnly[0].raw }), fs.createWriteStream(aFile))
    const ok = await new Promise((resolve) => {
      const p = spawn('ffmpeg', ['-y', '-i', vFile, '-i', aFile, '-c', 'copy', '-movflags', '+faststart', outFile])
      p.on('error', () => resolve(false))
      p.on('close', (code) => resolve(code === 0))
    })
    rmFile(vFile); rmFile(aFile)
    if (!ok) { rmFile(outFile); throw new Error('fusion ffmpeg échouée') }
    return { file: outFile, title }
  }
  throw new Error('aucun format vidéo')
}

// ---------- YouTube via l'ancien @hiudyy/ytdl (repli) ----------
async function ytViaHiudyy(target, audioOnly) {
  const lib = require('@hiudyy/ytdl')
  const fn = audioOnly ? lib.ytmp3 : lib.ytmp4
  if (typeof fn !== 'function') throw new Error('hiudyy indisponible')
  const data = await fn(target)
  const out = typeof data === 'string' ? data : data?.url || data?.result || data?.downloadUrl || data?.dl || null
  if (typeof out !== 'string' || !/^https?:\/\//.test(out)) throw new Error('hiudyy sans URL')
  return { url: out }
}

// ---------- Instagram : API libres, en parallèle ----------
async function igViaFreeApis(url) {
  const enc = encodeURIComponent(url)
  const endpoints = [
    'https://api.vreden.my.id/api/igdl?url=' + enc,
    'https://api.zenzxz.my.id/api/downloader/igdl?url=' + enc,
    'https://api.ferdev.my.id/downloader/instagram?url=' + enc,
    'https://api.agatz.xyz/api/igdl?url=' + enc
  ]
  const results = await Promise.allSettled(endpoints.map((e) => fetchJson(e, 15000)))
  for (const r of results) {
    if (r.status !== 'fulfilled' || !r.value) continue
    const { videos, images } = collectMediaUrls(r.value)
    if (videos[0]) return { url: videos[0], kind: 'video' }
    if (images[0]) return { url: images[0], kind: 'image' }
  }
  return null
}

// ---------- TikTok : tikwm + API libres ----------
async function tiktokViaApis(url) {
  const enc = encodeURIComponent(url)
  const [tik, vr] = await Promise.allSettled([
    fetchJson('https://api.tikwm.com/api/?url=' + enc + '&hd=1', 15000),
    fetchJson('https://api.vreden.my.id/api/tiktok?url=' + enc, 15000)
  ])
  if (tik.status === 'fulfilled' && tik.value?.data) {
    const d = tik.value.data
    if (d.play) return { url: d.play, kind: 'video', title: d.title || '' }
    if (d.wmplay) return { url: d.wmplay, kind: 'video', title: d.title || '' }
    if (Array.isArray(d.images) && d.images[0]) return { url: d.images[0], kind: 'image', title: d.title || '' }
  }
  if (vr.status === 'fulfilled' && vr.value) {
    const { videos, images } = collectMediaUrls(vr.value)
    if (videos[0]) return { url: videos[0], kind: 'video' }
    if (images[0]) return { url: images[0], kind: 'image' }
  }
  return null
}

// ---------- Facebook : API libres ----------
async function fbViaFreeApis(url) {
  const enc = encodeURIComponent(url)
  const endpoints = [
    'https://api.vreden.my.id/api/fbdl?url=' + enc,
    'https://api.zenzxz.my.id/api/downloader/fbdl?url=' + enc
  ]
  const results = await Promise.allSettled(endpoints.map((e) => fetchJson(e, 15000)))
  for (const r of results) {
    if (r.status !== 'fulfilled' || !r.value) continue
    const { videos } = collectMediaUrls(r.value)
    if (videos[0]) return { url: videos[0], kind: 'video' }
  }
  return null
}

// ---------- ancien plugin en dernier recours (fichiers intacts, clés intactes) ----------
// L'ancien plugin envoie ses propres messages (« JE TELECHARGE… », puis son
// erreur « #report … ») : sans filtre, l'utilisateur voyait TROIS messages
// pour une seule commande. On lui passe donc une connexion silencieuse qui
// filtre ses textes ; seuls ses médias (vidéo / audio / image) passent.
// L'erreur finale reste le message unique en français de ce plugin.
const OLD_NOISY = /JE TELECHARGE|SUCCÈS|SUCCESS|Cargando|Procesando|#report|QUELQUE CHOSE S'EST MAL PASSÉ|ENLACE \| URL/i
function quietConn(conn) {
  return new Proxy(conn, {
    get(t, k) {
      // Les messages filtrés renvoient une fausse clé : l'ancien plugin fait
      // « const {key} = await conn.sendMessage(...) » pour ses messages
      // d'attente — renvoyer null ferait planter sa déstructuration.
      const fakeKey = (chat) => ({ key: { id: 'osly-silencieux', remoteJid: chat, fromMe: true } })
      if (k === 'sendMessage') return async (chat, content, opts) => {
        const txt = content?.text || content?.caption || ''
        if (typeof txt === 'string' && OLD_NOISY.test(txt)) return fakeKey(chat)
        return t.sendMessage(chat, content, opts)
      }
      if (k === 'reply') return async (chat, text, ...rest) => {
        if (typeof text === 'string' && OLD_NOISY.test(text)) return fakeKey(chat)
        return t.reply(chat, text, ...rest)
      }
      const v = t[k]
      return typeof v === 'function' ? v.bind(t) : v
    }
  })
}
async function delegateOld(m, extra, file, cmd, url) {
  const mod = await import('./' + file)
  const fn = mod.default || mod
  const silent = quietConn(extra.conn)
  await fn(m, { ...extra, conn: silent, args: [url], text: url, command: cmd })
}

// ---------- handler principal ----------
let handler = async (m, { conn, args, text, usedPrefix, command }) => {
  const cmd = String(command || '').toLowerCase()
  const p = usedPrefix || '.'
  const raw = ((args && args.length ? args.join(' ') : '') || text || '').trim()
  const say = (t) => conn.sendMessage(m.chat, { text: t }, { quoted: m })
  const usage = (ex) => `🎬 *Osly — Téléchargement*\n\nUtilise la commande de cette façon :\n${p}${cmd} ${ex}\n\nPlateformes : YouTube, Instagram, Facebook, TikTok.`
  const failed = (raison) => `❌ Impossible de télécharger cette vidéo pour le moment.${raison ? '\nRaison : ' + raison : ''}\n\nRéessaie dans quelques instants, ou essaie un autre lien.`
  const urlMatch = raw.match(/https?:\/\/[^\s]+/i)
  const link = urlMatch ? urlMatch[0].replace(/[).,]+$/, '') : null

  const isVideoCmd = /^(video|fgmp4|dlmp4|getvid|ytmp4|ytv|yt)$/i.test(cmd)
  const isAudioCmd = /^(audio|fgmp3|dlmp3|getaud|ytmp3|yta)$/i.test(cmd)
  const isInstaCmd = /^(instagram|igdl|ig|insta)$/i.test(cmd)
  const isFbCmd = /^(facebook|fb|facebk)$/i.test(cmd)
  const isTiktokCmd = /^(tiktok|tt|tiktokdl)$/i.test(cmd)

  // ----- YouTube vidéo / audio -----
  if (isVideoCmd || isAudioCmd) {
    if (!raw) return say(usage('https://youtu.be/xxxxxxxxxxx'))
    let target = null
    let title = ''
    if (link) {
      target = cleanYouTubeUrl(link) || link
    } else {
      // Pas un lien : recherche YouTube (seulement ici, jamais sur un lien).
      try {
        const res = await yts.search({ query: raw, hl: 'fr', gl: 'FR' })
        if (res?.videos?.[0]) { target = res.videos[0].url; title = res.videos[0].title || '' }
      } catch (e) { console.log('[download] recherche YouTube échouée :', e?.message || e) }
    }
    if (!target) return say(failed('Aucune vidéo YouTube trouvée pour « ' + raw.slice(0, 80) + ' ».'))
    await say(isAudioCmd ? '🎵 *SUCCÈS*\n\nJE TÉLÉCHARGE TON AUDIO, PATIENTE UN INSTANT S\'IL TE PLAÎT' : '💚 *SUCCÈS*\n\nJE TÉLÉCHARGE TA VIDÉO, PATIENTE UN INSTANT S\'IL TE PLAÎT')
    let file = null
    try {
      const r = await ytViaDistube(target, isAudioCmd)
      title = title || r.title || ''
      if (r.url) {
        const ok = isAudioCmd ? await sendAudio(conn, m, { url: r.url, title }) : await sendVideo(conn, m, { url: r.url, title })
        if (ok) return
        return say(failed('La vidéo est trop lourde pour WhatsApp (plus de 450 Mo).'))
      }
      if (r.file) {
        file = r.file
        const ok = isAudioCmd ? await sendAudio(conn, m, { file, title }) : await sendVideo(conn, m, { file, title })
        if (ok) return
        return say(failed('La vidéo est trop lourde pour WhatsApp (plus de 250 Mo).'))
      }
    } catch (e) { console.log('[download] distube échoué :', e?.message || e) }
    finally { rmFile(file) }
    try {
      const r = await ytViaHiudyy(target, isAudioCmd)
      const ok = isAudioCmd ? await sendAudio(conn, m, { url: r.url, title }) : await sendVideo(conn, m, { url: r.url, title })
      if (ok) return
    } catch (e) { console.log('[download] hiudyy échoué :', e?.message || e) }
    try {
      await delegateOld(m, { conn, usedPrefix: p }, isAudioCmd ? 'descargas-yta.js' : 'descargas-ytv.js', isAudioCmd ? 'ytmp3' : 'ytmp4', target)
      return
    } catch (e) { console.log('[download] ancien plugin échoué :', e?.message || e) }
    return say(failed('YouTube ne répond pas pour ce lien. Essaie une autre vidéo.'))
  }

  // ----- Instagram -----
  if (isInstaCmd) {
    if (!link) return say(usage('https://www.instagram.com/reel/xxxxxxxxxxx/'))
    const target = cleanInstagramUrl(link) || cleanGenericUrl(link)
    await say('💚 *SUCCÈS*\n\nJE TÉLÉCHARGE TA VIDÉO, PATIENTE UN INSTANT S\'IL TE PLAÎT')
    try {
      const r = await igViaFreeApis(target)
      if (r?.url) {
        if (r.kind === 'image') {
          await conn.sendMessage(m.chat, { image: { url: r.url }, caption: 'Osly' }, { quoted: m })
        } else {
          const ok = await sendVideo(conn, m, { url: r.url, title: 'Vidéo Instagram' })
          if (ok) return
          return say(failed('La vidéo est trop lourde pour WhatsApp (plus de 450 Mo).'))
        }
        return
      }
    } catch (e) { console.log('[download] API IG échouée :', e?.message || e) }
    try {
      await delegateOld(m, { conn, usedPrefix: p }, 'descargas-ig.js', 'insta', target)
      return
    } catch (e) { console.log('[download] ancien .insta échoué :', e?.message || e) }
    return say(failed('Instagram a bloqué ce lien, ou les serveurs de téléchargement sont indisponibles. Essaie un autre reel public.'))
  }

  // ----- Facebook -----
  if (isFbCmd) {
    if (!link) return say(usage('https://www.facebook.com/watch/?v=xxxxxxxxxxx'))
    const target = cleanGenericUrl(link)
    await say('💚 *SUCCÈS*\n\nJE TÉLÉCHARGE TA VIDÉO, PATIENTE UN INSTANT S\'IL TE PLAÎT')
    try {
      const r = await fbViaFreeApis(target)
      if (r?.url) {
        const ok = await sendVideo(conn, m, { url: r.url, title: 'Vidéo Facebook' })
        if (ok) return
        return say(failed('La vidéo est trop lourde pour WhatsApp (plus de 450 Mo).'))
      }
    } catch (e) { console.log('[download] API FB échouée :', e?.message || e) }
    try {
      await delegateOld(m, { conn, usedPrefix: p }, 'descargas-facebook.js', 'facebk', target)
      return
    } catch (e) { console.log('[download] ancien .facebk échoué :', e?.message || e) }
    return say(failed('Facebook a bloqué ce lien, ou les serveurs de téléchargement sont indisponibles.'))
  }

  // ----- TikTok -----
  if (isTiktokCmd) {
    if (!link) return say(usage('https://www.tiktok.com/@utilisateur/video/xxxxxxxxxxx'))
    const target = cleanGenericUrl(link)
    await say('💚 *SUCCÈS*\n\nJE TÉLÉCHARGE TA VIDÉO, PATIENTE UN INSTANT S\'IL TE PLAÎT')
    try {
      const r = await tiktokViaApis(target)
      if (r?.url) {
        if (r.kind === 'image') {
          await conn.sendMessage(m.chat, { image: { url: r.url }, caption: 'Osly' }, { quoted: m })
        } else {
          const ok = await sendVideo(conn, m, { url: r.url, title: r.title || 'Vidéo TikTok' })
          if (ok) return
          return say(failed('La vidéo est trop lourde pour WhatsApp (plus de 450 Mo).'))
        }
        return
      }
    } catch (e) { console.log('[download] API TikTok échouée :', e?.message || e) }
    try {
      await delegateOld(m, { conn, usedPrefix: p }, 'descargas-tiktok.js', 'tiktok', target)
      return
    } catch (e) { console.log('[download] ancien .tiktok échoué :', e?.message || e) }
    return say(failed('TikTok a bloqué ce lien, ou les serveurs de téléchargement sont indisponibles.'))
  }
}

handler.help = ['ytmp4 <lien>', 'ytmp3 <lien>', 'insta <lien>', 'facebk <lien>', 'tiktok <lien>']
handler.tags = ['downloader']
handler.command = /^(video|fgmp4|dlmp4|getvid|ytmp4|ytv|yt|audio|fgmp3|dlmp3|getaud|ytmp3|yta|instagram|igdl|ig|insta|facebook|fb|facebk|tiktok|tt|tiktokdl)$/i
export default handler
