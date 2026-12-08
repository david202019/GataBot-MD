// Traduction française (déc. 2026, Lbodiza/bot) de spanish-es.js.
// Mêmes clés et mêmes signatures — seuls les textes ont été traduits.
const MID_GB = {
idioma: 'Français',
idioma_code: 'fr',

//main.js
methodCode1: 'MÉTHODE DE CONNEXION',
methodCode2: 'COMMENT VOULEZ-VOUS VOUS CONNECTER?',
methodCode3: 'Option',
methodCode4: 'Code QR',
methodCode5: 'Code à 8 chiffres.',
methodCode6: 'Écrivez seulement le numéro de',
methodCode7: 'l\'option pour vous connecter.',
methodCode8: 'CONSEIL',
methodCode9: 'Si vous utilisez Termux, Replit, Linux ou Windows',
methodCode10: 'Utilisez ces commandes pour un lancement direct:',
methodCode11: (chalk) =>
`SEULS LES NUMÉROS ${chalk.bold.greenBright('1')} OU ${chalk.bold.greenBright('2')} SONT AUTORISÉS, NI LETTRES NI SYMBOLES SPÉCIAUX.\n${chalk.bold.yellowBright('CONSEIL: COPIEZ LE NUMÉRO DE L\'OPTION ET COLLEZ-LE DANS LA CONSOLE.')}`,
methodCode12: 'Démarrer avec le code QR',
methodCode13: 'Démarrer avec le code à 8 chiffres',
methodCode14: 'Démarrage par défaut avec options',
phNumber2: (chalk) =>
`Veuillez entrer le numéro WhatsApp.\n${chalk.bold.yellowBright('CONSEIL: Copiez le numéro WhatsApp et collez-le dans la console.')}\n${chalk.bold.yellowBright('Exemple: +212632739490')}\n${chalk.bold.magentaBright('---> ')}`,
pairingCode: 'CODE DE CONNEXION:',
mCodigoQR: `\n✅ SCANNEZ LE CODE QR, IL EXPIRE DANS 45 SECONDES`,
mConexion: `\n❒⸺⸺⸺⸺【• CONNECTÉ •】⸺⸺⸺⸺❒\n│\n│ 🟢 Connecté à WhatsApp avec succès.\n│\n❒⸺⸺⸺⸺【• CONNECTÉ •】⸺⸺⸺⸺❒`,
mConexionOFF: '\n❌𒌍 CONNEXION REMPLACÉE, VEUILLEZ PATIENTER, JE REDÉMARRE...\nSI UNE ERREUR APPARAÎT, RELANCEZ AVEC: npm start',

//Alertas
mAdminTrue: '*Tu es admin, il n\'y aura pas de conséquences* 🤭',
mAdmin: '*Je dois être admin pour pouvoir supprimer*',
mOwner: '*Si tu as les permissions ou si tu es propriétaire, utilise `#on restringir`*\n\n> _Si tu l\'actives, les fonctions ne seront pas limitées_',
mAntiDelete: '*Désactive la fonction anti-suppression avec `#off antieliminar` pour éviter le renvoi de messages non désirés*',
mAdvertencia: '> ⚠️ *AVERTISSEMENT 𓃠*\n\n',
mInfo: '> 📢 *INFORMATION 𓃠*\n\n',
mExito: '> ✅ *SUCCÈS 𓃠*\n\n',
mError: '> ❌ *ERREUR 𓃠*\n\n',

//_allantilink.js
mTiktok: '*Lien TikTok non autorisé!*\n*Je vais te supprimer*',
mYoutube: '*Lien YouTube non autorisé!*\n*Je vais te supprimer*',
mTelegram: '*Lien Telegram non autorisé!*\n*Je vais te supprimer*',
mFacebook: '*Lien Facebook non autorisé!*\n*Je vais te supprimer*',
mInstagram: '*Lien Instagram non autorisé!*\n*Je vais te supprimer*',
mX: '*Lien X (Twitter) non autorisé!*\n*Je vais te supprimer*',
mDiscord: '*Lien Discord non autorisé!*\n*Je vais te supprimer*',
mThreads: '*Lien Threads non autorisé!*\n*Je vais te supprimer*',
mTwitch: '*Lien Twitch non autorisé!*\n*Je vais te supprimer*',

//_antilink.js
mWhatsApp: '*Ce type de lien WhatsApp n\'est pas autorisé!*\n*Je vais te supprimer*',

//_antilink2.js
mWhatsApp2: '*Aucun type de lien n\'est autorisé!*\n*Je vais te supprimer*',

//antiprivado.js
smsprivado: (m, cuentas) =>
`*@${m.sender.split`@`[0]} Il est interdit d'écrire en privé*\n\n> *Rejoins la communauté Lbodiza/bot pour savoir comment avoir ton propre bot WhatsApp*\n${cuentas}\n\n⚠️ \`\`\`Tu seras bloqué(e)\`\`\` ⚠️`,

//_anti-internacional.js
mFake: (m) => `✋ *L'utilisateur @${m.sender.split`@`[0]} n'est pas autorisé dans ce groupe!*`,
mFake2: (user) => `🚫 *L'utilisateur @${user.split`@`[0]} n'est pas le bienvenu dans ce groupe!*`,

//antispam.js
smsNoSpam: 'SPAM DE MESSAGES LÉGER',
smsNoSpam1: (m, motive) => `*@${m.sender.split`@`[0]} NE PEUT PAS UTILISER DE COMMANDES PENDANT 30 SECONDES*\n\n*MOTIF: ${motive}*`,
smsNoSpam2: 'SPAM DE MESSAGES MODÉRÉ',
smsNoSpam3: (m, motive) => `*@${m.sender.split`@`[0]} NE PEUT PAS UTILISER DE COMMANDES PENDANT 1 MINUTE*\n\n*MOTIF: ${motive}*`,
smsNoSpam4: 'SPAM DE MESSAGES ALARMANT',
smsNoSpam5: (m, motive) => `*@${m.sender.split`@`[0]} NE PEUT PAS UTILISER DE COMMANDES PENDANT 2 MINUTES*\n\n*MOTIF: ${motive}*`,
smsNoSpam6: (mention, sender) => `*${mention} IL EST INTERDIT DE SPAMMER LES MESSAGES!!*`,

//antitraba.js
smsAntiTraba: (m) => `L'administrateur @${m.sender.split('@')[0]} vient d'envoyer un texte qui contient beaucoup de caractères -.-!`,
smsAntiTraba2: '[!] Un message contenant beaucoup de caractères a été détecté [!]',
smsAntiTraba3: 'Marquer le chat comme lu ✓',
smsAntiTraba4: (m, name) =>
`Le numéro: wa.me/${m.sender.split('@')[0]}\n• Alias: ${name}\n‼️Vient d'envoyer un texte qui contient beaucoup de caractères et qui peut provoquer des pannes sur les appareils`,

//_autodetec.js
smsAutodetec1: (usuario, m) =>
`*» ${usuario}*\n*𝘼 𝘾𝙃𝘼𝙉𝙂𝙀 𝙇𝙀 𝙉𝙊𝙈 𝘿𝙐 𝙂𝙍𝙊𝙐𝙋𝙀*\n\n🔰 *𝙈𝘼𝙄𝙉𝙏𝙀𝙉𝘼𝙉𝙏 𝙇𝙀 𝙂𝙍𝙊𝙐𝙋𝙀 𝙎'𝘼𝙋𝙋𝙀𝙇𝙇𝙀:*\n*${m.messageStubParameters[0]}*`,
smsAutodetec2: (usuario, groupMetadata) => `*» ${usuario}*\n*𝘼 𝘾𝙃𝘼𝙉𝙂𝙀 𝙇'𝙄𝙈𝘼𝙂𝙀 𝘿𝙀:*\n*${groupMetadata.subject}*`,
smsAutodetec3: (usuario, m) => `*» ${usuario}*\n*𝘼 𝘾𝙃𝘼𝙉𝙂𝙀 𝙇𝘼 𝘿𝙀𝙎𝘾𝙍𝙄𝙋𝙏𝙄𝙊𝙉 𝘿𝙐 𝙂𝙍𝙊𝙐𝙋𝙀\n🔰 *𝙇𝘼 𝙉𝙊𝙐𝙑𝙀𝙇𝙇𝙀 𝘿𝙀𝙎𝘾𝙍𝙄𝙋𝙏𝙄𝙊𝙉 𝙀𝙎𝙏:*`,
smsAutodetec4: (usuario, m, groupMetadata) =>
`🔒 ${usuario}*\n*𝘼 𝘼𝙐𝙏𝙊𝙍𝙄𝙎𝙀 ${m.messageStubParameters[0] == 'on'? '𝙎𝙀𝙐𝙇𝙀𝙈𝙀𝙉𝙏 𝙇𝙀𝙎 𝘼𝘿𝙈𝙄𝙉𝙎': '𝙏𝙊𝙐𝙏 𝙇𝙀 𝙈𝙊𝙉𝘿𝙀'} À 𝘾𝙊𝙉𝙁𝙄𝙂𝙐𝙍𝙀𝙍 ${groupMetadata.subject}*`,
smsAutodetec5: (groupMetadata, usuario) => `*𝙇𝙀 𝙇𝙄𝙀𝙉 𝘿𝙀 ${groupMetadata.subject} 𝘼 𝙀𝙏𝙀 𝙍𝙀𝙄𝙉𝙄𝙏𝙄𝘼𝙇𝙄𝙎𝙀 𝙋𝘼𝙍:*\n*» ${usuario}*`,
smsAutodetec6: (m) =>
`𝙇𝙀 𝙂𝙍𝙊𝙐𝙋𝙀 *${m.messageStubParameters[0] == 'on'? '𝙀𝙎𝙏 𝙁𝙀𝙍𝙈𝙀 🔒': '𝙀𝙎𝙏 𝙊𝙐𝙑𝙀𝙍𝙏 🔓'}*\n ${m.messageStubParameters[0] == 'on'? '𝙎𝙀𝙐𝙇𝙎 𝙇𝙀𝙎 𝘼𝘿𝙈𝙄𝙉𝙎 𝙋𝙀𝙐𝙑𝙀𝙉𝙏 𝙀𝘾𝙍𝙄𝙍𝙀': '𝙏𝙊𝙐𝙏 𝙇𝙀 𝙈𝙊𝙉𝘿𝙀 𝙋𝙀𝙐𝙏 𝙀𝘾𝙍𝙄𝙍𝙀'} 𝘿𝘼𝙉𝙎 𝘾𝙀 𝙂𝙍𝙊𝙐𝙋𝙀*`,
smsAutodetec7: (m, usuario) => `@${m.messageStubParameters[0].split`@`[0]} 𝙀𝙎𝙏 𝙈𝘼𝙄𝙉𝙏𝙀𝙉𝘼𝙉𝙏 𝘼𝘿𝙈𝙄𝙉 𝘿𝘼𝙉𝙎 𝘾𝙀 𝙂𝙍𝙊𝙐𝙋𝙀\n\n😼🫵𝘼𝘾𝙏𝙄𝙊𝙉 𝙍𝙀𝘼𝙇𝙄𝙎𝙀𝙀 𝙋𝘼𝙍: ${usuario}`,
smsAutodetec8: (m, usuario) => `@${m.messageStubParameters[0].split`@`[0]} 𝙉'𝙀𝙎𝙏 𝙋𝙇𝙐𝙎 𝘼𝘿𝙈𝙄𝙉 𝘿𝘼𝙉𝙎 𝘾𝙀 𝙂𝙍𝙊𝙐𝙋𝙀\n\n😼🫵𝘼𝘾𝙏𝙄𝙊𝙉 𝙍𝙀𝘼𝙇𝙄𝙎𝙀𝙀 𝙋𝘼𝙍: ${usuario}`,
smsAutodetec9: (usuario, m) => `*» ${usuario}*\n*𝘼 𝘾𝙃𝘼𝙉𝙂𝙀 𝙇𝘼 𝘿𝙐𝙍𝙀𝙀 𝘿𝙀𝙎 𝙈𝙀𝙎𝙎𝘼𝙂𝙀𝙎 𝙀𝙋𝙃𝙀𝙈𝙀𝙍𝙀𝙎 À: *@${m.messageStubParameters[0]}*`,
smsAutodetec10: (usuario, m) => `*» ${usuario}*\n*𝘼 𝘿𝙀𝙎𝘼𝘾𝙏𝙄𝙑𝙀* 𝙇𝙀𝙎 𝙈𝙀𝙎𝙎𝘼𝙂𝙀𝙎 𝙀𝙋𝙃𝙀𝙈𝙀𝙍𝙀𝙎`,

//_antitoxic.js
antitoxic1: (isToxic, m, user) =>
`☣️ *MOT INTERDIT* ☣️\n\n*@${m.sender.split`@`[0]}* Le mot \`(${isToxic})\` est interdit dans ce groupe!!\n\n⚠️ *Avertissements:* \`${user.warn}/4\`\n\n> Si tu as 4 avertissements ou plus, tu seras exclu(e) du groupe`,
antitoxic2: (isToxic, m) =>
`☣️ *MOT INTERDIT* ☣️\n\n*@${m.sender.split`@`[0]}* Tu seras exclu(e) pour avoir dit \`(${isToxic})\`, tu es toxique dans le groupe!! 🚷`,

//_antiviewonce.js
antiviewonce: (type, fileSize, m, msg) =>
`🕵️‍♀️ *ANTI VUE UNIQUE* 🕵️\n
🚫 *Ne pas cacher* ${type === 'imageMessage'? '`Image` 📷': type === 'videoMessage'? '`Vidéo` 🎥': type === 'audioMessage'? '`Message vocal` 🔊': 'ce message'}
- *Taille:* \`\`\`${fileSize}\`\`\`
- *Utilisateur:* *@${m.sender.split('@')[0]}*
${msg[type].caption? `- *Texte:* ${msg[type].caption}`: ''}`.trim(),

//información
smsinfo: '💖 *Informe-toi des nouveautés et pense à avoir la dernière version.*',
name: '𝙉𝙊𝙈',
user: '𝙐𝙏𝙄𝙇𝙄𝙎𝘼𝙏𝙀𝙐𝙍(𝙏𝙍𝙄𝘾𝙀)',

//Descargar
smsYT1: '𝙏𝙄𝙏𝙍𝙀',
smsYT2: '𝘼𝙐𝙏𝙀𝙐𝙍(𝙀)',
smsYT3: '𝙋𝘼𝙍𝙊𝙇𝙀𝙎',
smsYT4: '𝙇𝙄𝙀𝙉:',
smsYT5: '𝘿𝙐𝙍𝙀𝙀:',
smsYT6: '𝘼𝙍𝙏𝙄𝙎𝙏𝙀',
smsYT7: '𝘼𝙇𝘽𝙐𝙈',
smsYT8: '𝘿𝘼𝙏𝙀',
smsYT9: '𝙂𝙀𝙉𝙍𝙀𝙎',
smsYT9: '𝙈𝙄𝙎 𝙀𝙉 𝙇𝙄𝙂𝙉𝙀',
smsYT10: '𝙑𝙐𝙀𝙎',
smsYT11: '𝙋𝙊𝙄𝘿𝙎',
smsYT12: '𝙏𝙔𝙋𝙀',
smsYT13: '𝘼𝙍𝙏𝙄𝙎𝙏𝙀',
smsYT14: '𝘿𝙀𝙎𝘾𝙍𝙄𝙋𝙏𝙄𝙊𝙉',
smsYT15: '𝙋𝙐𝘽𝙇𝙄𝙀',
smsinsta1: '𝘼𝘽𝙊𝙉𝙉𝙀𝙎',
smsinsta2: '𝘼𝘽𝙊𝙉𝙉𝙀𝙈𝙀𝙉𝙏𝙎',
smsinsta3: '𝙋𝙐𝘽𝙇𝙄𝘾𝘼𝙏𝙄𝙊𝙉𝙎',
smsinsta4: '𝘽𝙄𝙊𝙂𝙍𝘼𝙋𝙃𝙄𝙀',
smsinsta5: '𝙅\'𝘼𝙄𝙈𝙀',

//descarga
smsYtlist: (usedPrefix) =>
`𝙏𝙐 𝙋𝙀𝙐𝙓 𝙏𝙀𝙇𝙀𝘾𝙃𝘼𝙍𝙂𝙀𝙍 𝙇𝘼 𝙑𝙄𝘿𝙀𝙊 𝙌𝙐𝙀 𝙏𝙐 𝙑𝙀𝙐𝙓 𝘿𝙀 𝘾𝙀𝙏𝙏𝙀 𝙁𝘼𝘾𝙊𝙉:\n${usedPrefix}video <numero>\n${usedPrefix}audio <numero>\n\n*𝙀𝙓𝙀𝙈𝙋𝙇𝙀:*`,
smsfb: '𝙑𝙄𝘿𝙀𝙊 𝙁𝘼𝘾𝙀𝘽𝙊𝙊𝙆',
smsfb2: '𝙋𝘼𝙏𝙄𝙀𝙉𝙏𝙀 𝙐𝙉 𝙄𝙉𝙎𝙏𝘼𝙉𝙏, 𝙅𝙀 𝙏𝙀𝙇𝙀𝘾𝙃𝘼𝙍𝙂𝙀 𝙏𝘼 𝙑𝙄𝘿𝙀𝙊 𝙁𝘼𝘾𝙀𝘽𝙊𝙊𝙆',
smsfb3: '𝙌𝙐𝙀𝙇𝙌𝙐𝙀 𝘾𝙃𝙊𝙎𝙀 𝙎\'𝙀𝙎𝙏 𝙈𝘼𝙇 𝙋𝘼𝙎𝙎𝙀, 𝙐𝙏𝙄𝙇𝙄𝙎𝙀 𝙐𝙉 𝙇𝙄𝙀𝙉 𝙁𝘼𝘾𝙀𝘽𝙊𝙊𝙆 𝙑𝘼𝙇𝙄𝘿𝙀',
smsgit: '𝙇𝙄𝙀𝙉 𝙉𝙊𝙉 𝙑𝘼𝙇𝙄𝘿𝙀. 𝘾𝙀 𝘿𝙊𝙄𝙏 𝙀𝙏𝙍𝙀 𝙐𝙉 𝙇𝙄𝙀𝙉 𝙂𝙄𝙏𝙃𝙐𝘽',
smsgit2: '𝙀𝙉𝙑𝙊𝙄 𝘿𝙐 𝙁𝙄𝘾𝙃𝙄𝙀𝙍, 𝙐𝙉 𝙄𝙉𝙎𝙏𝘼𝙉𝙏 🚀\n𝙎𝙄 𝙏𝙐 𝙉𝙀 𝙍𝙀𝘾𝙊𝙄𝙎 𝙋𝘼𝙎 𝙇𝙀 𝙁𝙄𝘾𝙃𝙄𝙀𝙍, 𝘾\'𝙀𝙎𝙏 𝙌𝙐𝙀 𝙇𝙀 𝘿𝙀𝙋𝙊𝙏 𝙀𝙎𝙏 𝙇𝙊𝙐𝙍𝘿. 🚀',
smsInsta: '𝙀𝙉𝙏𝙍𝙀 𝙐𝙉 𝙇𝙄𝙀𝙉 𝙄𝙉𝙎𝙏𝘼𝙂𝙍𝘼𝙈 𝙋𝙊𝙐𝙍 𝙏𝙀𝙇𝙀𝘾𝙃𝘼𝙍𝙂𝙀𝙍 𝙏𝘼 𝙑𝙄𝘿𝙀𝙊 𝙊𝙐 𝙏𝙊𝙉 𝙄𝙈𝘼𝙂𝙀\n𝙀𝙓𝙀𝙈𝙋𝙇𝙀',
smsInsta2: '𝙀𝙉𝙏𝙍𝙀 𝙇𝙀 𝙉𝙊𝙈 𝘿\'𝙐𝙏𝙄𝙇𝙄𝙎𝘼𝙏𝙀𝙐𝙍 𝙄𝙉𝙎𝙏𝘼𝙂𝙍𝘼𝙈 𝙋𝙊𝙐𝙍 𝙏𝙀𝙇𝙀𝘾𝙃𝘼𝙍𝙂𝙀𝙍 𝙇𝙀𝙎 𝙎𝙏𝙊𝙍𝙄𝙀𝙎\n𝙀𝙓𝙀𝙈𝙋𝙇𝙀',
smsInsta3: '𝙐𝙏𝙄𝙇𝙄𝙎𝘼𝙏𝙀𝙐𝙍 𝙄𝙉𝙑𝘼𝙇𝙄𝘿𝙀 𝙊𝙐 𝙎𝘼𝙉𝙎 𝙎𝙏𝙊𝙍𝙄𝙀𝙎',
smsFire: '𝙀𝙉𝙏𝙍𝙀 𝙐𝙉 𝙇𝙄𝙀𝙉 𝙈𝙀𝘿𝙄𝘼𝙁𝙄𝙍𝙀 𝙑𝘼𝙇𝙄𝘿𝙀.',
smsApk: '*𝙀𝘾𝙍𝙄𝙎 𝙇𝙀 𝙉𝙊𝙈 𝘿𝙀 𝙇\'𝘼𝙋𝙆*',
smsApk2: '𝘿𝙀𝙍𝙉𝙄𝙀𝙍𝙀 𝙈𝙄𝙎𝙀 À 𝙅𝙊𝙐𝙍',
smsApk3: '𝘼𝙋𝙆 𝙏𝙀𝙇𝙀𝘾𝙃𝘼𝙍𝙂𝙀𝙀𝙎',
smsApk4: 'L\'APK EST TROP LOURD.',
smsTikTok: '𝙀𝘾𝙍𝙄𝙎 𝙇𝙀 𝙉𝙊𝙈 𝘿\'𝙐𝙏𝙄𝙇𝙄𝙎𝘼𝙏𝙀𝙐𝙍 𝙏𝙄𝙆𝙏𝙊𝙆 𝙎𝘼𝙉𝙎 𝙐𝙏𝙄𝙇𝙄𝙎𝙀𝙍 (@)\n𝙀𝙓𝙀𝙈𝙋𝙇𝙀',
smsTikTok1: '𝙋𝙃𝙊𝙏𝙊 𝘿𝙀 𝙋𝙍𝙊𝙁𝙄𝙇',
smsTikTok2: '𝙏𝙐 𝘿𝙊𝙄𝙎 𝙀𝙉𝙏𝙍𝙀𝙍 𝙐𝙉 𝙇𝙄𝙀𝙉 𝙏𝙄𝙆𝙏𝙊𝙆 𝙋𝙊𝙐𝙍 𝙏𝙀𝙇𝙀𝘾𝙃𝘼𝙍𝙂𝙀𝙍 𝙇𝘼 𝙑𝙄𝘿𝙀𝙊\n𝙀𝙓𝙀𝙈𝙋𝙇𝙀',
smsTikTok3: '𝙇𝙀 𝙇𝙄𝙀𝙉 𝙏𝙄𝙆𝙏𝙊𝙆 𝙀𝙎𝙏 𝙄𝙉𝘾𝙊𝙍𝙍𝙀𝘾𝙏, 𝙑𝙀𝙍𝙄𝙁𝙄𝙀 𝙌𝙐\'𝙄𝙇 𝙀𝙎𝙏 𝙑𝘼𝙇𝙄𝘿𝙀',
smsTikTok4: '𝙏𝙐 𝘼𝙐𝙍𝘼𝙎 𝘽𝙄𝙀𝙉𝙏𝙊𝙏 𝙏𝘼 𝙑𝙄𝘿𝙀𝙊 𝙏𝙄𝙆𝙏𝙊𝙆 😸',
smsTikTok5: (anu) => `*1 image sur ${anu.length} envoyée.* ✅\n_Le reste sera visible dans le chat privé du bot_ 😸`,
smsTikTok6: '𝙀𝘾𝙍𝙄𝙎 𝙇𝙀 𝙉𝙊𝙈 𝘿\'𝙐𝙏𝙄𝙇𝙄𝙎𝘼𝙏𝙀𝙐𝙍 𝙏𝙄𝙆𝙏𝙊𝙆 𝙎𝘼𝙉𝙎 𝙐𝙏𝙄𝙇𝙄𝙎𝙀𝙍 (@)\n𝙀𝙓𝙀𝙈𝙋𝙇𝙀',
smsSpoti: 'Envoi de la chanson...',
smsAguarde: (additionalText) => `𝙀𝙉𝙑𝙊𝙄 ${additionalText}, 𝙋𝘼𝙏𝙄𝙀𝙉𝙏𝙀 𝙐𝙉 𝙄𝙉𝙎𝙏𝘼𝙉𝙏`,
smsAud: '𝙅𝙀 𝙏𝙀𝙇𝙀𝘾𝙃𝘼𝙍𝙂𝙀 𝙏𝙊𝙉 𝘼𝙐𝘿𝙄𝙊, 𝙋𝘼𝙏𝙄𝙀𝙉𝙏𝙀 𝙐𝙉 𝙄𝙉𝙎𝙏𝘼𝙉𝙏 𝙎\'𝙄𝙇 𝙏𝙀 𝙋𝙇𝘼𝙄𝙏',
smsVid: '𝙅𝙀 𝙏𝙀𝙇𝙀𝘾𝙃𝘼𝙍𝙂𝙀 𝙏𝘼 𝙑𝙄𝘿𝙀𝙊, 𝙋𝘼𝙏𝙄𝙀𝙉𝙏𝙀 𝙐𝙉 𝙄𝙉𝙎𝙏𝘼𝙉𝙏 𝙎\'𝙄𝙇 𝙏𝙀 𝙋𝙇𝘼𝙄𝙏',
smsYT: '𝘼𝙐𝘾𝙐𝙉 𝙇𝙄𝙀𝙉 𝙏𝙍𝙊𝙐𝙑𝙀 𝙋𝙊𝙐𝙍 𝘾𝙀 𝙉𝙐𝙈𝙀𝙍𝙊, 𝙀𝙉𝙏𝙍𝙀 𝙐𝙉 𝙉𝙐𝙈𝙀𝙍𝙊 𝙀𝙉𝙏𝙍𝙀 1 𝙀𝙏 𝙇𝙀',
smsY2: (usedPrefix, command) =>
`𝙋𝙊𝙐𝙍 𝙐𝙏𝙄𝙇𝙄𝙎𝙀𝙍 𝘾𝙀𝙏𝙏𝙀 𝘾𝙊𝙈𝙈𝘼𝙉𝘿𝙀 𝘿𝙀 𝘾𝙀𝙏𝙏𝙀 𝙁𝘼𝘾𝙊𝙉 (${usedPrefix + command} <numero>), 𝙁𝘼𝙄𝙎 𝘿'𝘼𝘽𝙊𝙍𝘿 𝙇𝘼 𝙍𝙀𝘾𝙃𝙀𝙍𝘾𝙃𝙀 𝘿𝙀 𝙑𝙄𝘿𝙀𝙊𝙎 𝘼𝙑𝙀𝘾 𝙇𝘼 𝘾𝙊𝙈𝙈𝘼𝙉𝘿𝙀`,

//ejemplos
smsMalused: '𝙀𝘾𝙍𝙄𝙎 𝘾𝙀 𝙌𝙐𝙀 𝙏𝙐 𝙑𝙀𝙐𝙓 𝘾𝙃𝙀𝙍𝘾𝙃𝙀𝙍\n𝙀𝙓𝙀𝙈𝙋𝙇𝙀\n',
smsMalused2: '𝙀𝘾𝙍𝙄𝙎 𝙇𝙀 𝙉𝙊𝙈 𝘿\'𝙐𝙉 𝘼𝙉𝙄𝙈𝙀',
smsMalused3: '𝙀𝙉𝙏𝙍𝙀 𝙇𝙀 𝙉𝙊𝙈 𝘿\'𝙐𝙉𝙀 𝘾𝙃𝘼𝙉𝙎𝙊𝙉 𝙋𝙊𝙐𝙍 𝙊𝘽𝙏𝙀𝙉𝙄𝙍 𝙇𝙀𝙎 𝙋𝘼𝙍𝙊𝙇𝙀𝙎\n𝙀𝙓𝙀𝙈𝙋𝙇𝙀',
smsMalused4: '𝙀𝘾𝙍𝙄𝙎 𝙇𝙀 𝙉𝙊𝙈 𝘿\'𝙐𝙉𝙀 𝙑𝙄𝘿𝙀𝙊 𝙊𝙐 𝘿\'𝙐𝙉𝙀 𝘾𝙃𝘼𝙄𝙉𝙀 𝙔𝙊𝙐𝙏𝙐𝘽𝙀',
smsMalused4: '𝙀𝘾𝙍𝙄𝙎 𝙇𝙀 𝙉𝙊𝙈 𝙊𝙐 𝙇𝙀 𝙏𝙄𝙏𝙍𝙀\n𝙀𝙓𝙀𝙈𝙋𝙇𝙀',
smsMalused5: '𝙀𝙉𝙏𝙍𝙀 𝙐𝙉 𝙇𝙄𝙀𝙉 𝙁𝘼𝘾𝙀𝘽𝙊𝙊𝙆 𝙋𝙊𝙐𝙍 𝙏𝙀𝙇𝙀𝘾𝙃𝘼𝙍𝙂𝙀𝙍 𝙇𝘼 𝙑𝙄𝘿𝙀𝙊\n𝙀𝙓𝙀𝙈𝙋𝙇𝙀',
smsMalused6: '𝙀𝘾𝙍𝙄𝙎 𝙇𝙀 𝙇𝙄𝙀𝙉 𝙂𝙄𝙏𝙃𝙐𝘽\n𝙀𝙓𝙀𝙈𝙋𝙇𝙀',
smsMalused7: '⚡ *UTILISE LA COMMANDE DE CETTE FAÇON:*\n',
smsMalused8: `🐈 *TU DOIS UTILISER LA COMMANDE COMME DANS CET EXEMPLE:*\n`,
smsMalused9: `🐈 *RÉPONDS À UN MESSAGE AVEC LA COMMANDE OU UTILISE CET EXEMPLE:*\n`,

//Error
smsMalError: `\`\`\`UNE ERREUR INATTENDUE EST SURVENUE.\`\`\``,
smsMalError2: `\`\`\`UN PROBLÈME EST SURVENU.\`\`\`\n`,
smsMalError3: `\`\`\`QUELQUE CHOSE S'EST MAL PASSÉ, SIGNALE CETTE COMMANDE AVEC:\`\`\`\n`,

//grupos
smsAdd:
'Salut! Je me présente, je suis Lbodiza/bot 🐈, un bot WhatsApp. Quelqu\'un du groupe a utilisé la commande pour t\'ajouter au groupe, mais je n\'ai pas pu t\'ajouter, alors je t\'envoie l\'invitation pour que tu rejoignes le groupe, on t\'attend avec impatience!!',
smsAdd2: 'Envoi de l\'invitation en privé...',
smsGrup: '𝙏𝙊𝙐𝙏 𝙇𝙀 𝙈𝙊𝙉𝘿𝙀 𝙋𝙀𝙐𝙏 𝙀𝘾𝙍𝙄𝙍𝙀 𝘿𝘼𝙉𝙎 𝘾𝙀 𝙂𝙍𝙊𝙐𝙋𝙀!!',
smaGrup2: '𝙎𝙀𝙐𝙇𝙎 𝙇𝙀𝙎 𝘼𝘿𝙈𝙄𝙉𝙎 𝙋𝙀𝙐𝙑𝙀𝙉𝙏 𝙀𝘾𝙍𝙄𝙍𝙀 𝘿𝘼𝙉𝙎 𝘾𝙀 𝙂𝙍𝙊𝙐𝙋𝙀!!',

//buscadores
buscador: '*RÉSULTATS DE:* ',
buscador2: '𝙀𝙋𝙄𝙎𝙊𝘿𝙀𝙎:',
buscador3: '𝙁𝙊𝙍𝙈𝘼𝙏:',
buscador3: '𝘽𝘼𝙎𝙀 𝙎𝙐𝙍:',
buscador4: '𝙎𝙊𝙍𝙏𝙄 𝙇𝙀:',
buscador5: '𝙈𝙀𝙈𝘽𝙍𝙀𝙎:',
buscador6: '𝙁𝘼𝙑𝙊𝙍𝙄𝙎:',
buscador7: '𝘾𝙇𝘼𝙎𝙎𝙄𝙁𝙄𝘾𝘼𝙏𝙄𝙊𝙉:',
buscador8: '𝘽𝘼𝙉𝘿𝙀-𝘼𝙉𝙉𝙊𝙉𝘾𝙀:',
buscador9: '*🔎 𝙅\'𝘼𝙄 𝙏𝙍𝙊𝙐𝙑𝙀 𝘾𝙀𝘾𝙄:*',
buscador10: '𝘼𝙐𝘾𝙐𝙉 𝙁𝙄𝙇𝙈 𝙏𝙍𝙊𝙐𝙑𝙀',
buscador11: '𝘽𝙇𝙊𝙌𝙐𝙀𝙐𝙍 𝘿𝙀 𝙋𝙐𝘽𝙇𝙄𝘾𝙄𝙏𝙀𝙎 𝙍𝙀𝘾𝙊𝙈𝙈𝘼𝙉𝘿𝙀',

//convertido
smsconvert: '𝙍𝙀𝙋𝙊𝙉𝘿𝙎 𝙊𝙐 𝙈𝙀𝙉𝙏𝙄𝙊𝙉𝙉𝙀 𝙐𝙉𝙀 𝙄𝙈𝘼𝙂𝙀',
smsconvert1: '𝙋𝘼𝙏𝙄𝙀𝙉𝙏𝙀, 𝙅𝙀 𝘾𝙊𝙉𝙑𝙀𝙍𝙏𝙄𝙎 𝙇\'𝙄𝙈𝘼𝙂𝙀 𝙀𝙉 𝘿𝙀𝙎𝙎𝙄𝙉 𝘼𝙉𝙄𝙈𝙀, 𝙎𝙊𝙄𝙎 𝙋𝘼𝙏𝙄𝙀𝙉𝙏 𝙋𝙀𝙉𝘿𝘼𝙉𝙏 𝙌𝙐𝙀 𝙅\'𝙀𝙉𝙑𝙊𝙄𝙀 𝙇𝙀 𝙍𝙀𝙎𝙐𝙇𝙏𝘼𝙏',
smsconvert2: '𝙀𝙍𝙍𝙀𝙐𝙍, 𝙑𝙀𝙍𝙄𝙁𝙄𝙀 𝙌𝙐𝙀 𝙇\'𝙄𝙈𝘼𝙂𝙀 𝙀𝙎𝙏 𝘽𝙄𝙀𝙉 𝙇𝙀 𝙑𝙄𝙎𝘼𝙂𝙀 𝘿\'𝙐𝙉𝙀 𝙋𝙀𝙍𝙎𝙊𝙉𝙉𝙀',
smsconvert3: '𝙍𝙀𝙋𝙊𝙉𝘿𝙎 À 𝙐𝙉 𝙎𝙏𝙄𝘾𝙆𝙀𝙍 𝙋𝙊𝙐𝙍 𝙇𝙀 𝘾𝙊𝙉𝙑𝙀𝙍𝙏𝙄𝙍 𝙀𝙉 𝙄𝙈𝘼𝙂𝙀, 𝙐𝙏𝙄𝙇𝙄𝙎𝙀 𝙇𝘼 𝘾𝙊𝙈𝙈𝘼𝙉𝘿𝙀',
smsconvert4: '𝙍𝙀𝙋𝙊𝙉𝘿𝙎 À 𝙐𝙉𝙀 𝙑𝙄𝘿𝙀𝙊 𝙊𝙐 𝙐𝙉𝙀 𝙉𝙊𝙏𝙀 𝙑𝙊𝘾𝘼𝙇𝙀 𝙋𝙊𝙐𝙍 𝘾𝙊𝙉𝙑𝙀𝙍𝙏𝙄𝙍 𝙀𝙉 𝘼𝙐𝘿𝙄𝙊 | 𝙈𝙋3',
smsconvert5: '𝙅𝙀 𝙉\'𝘼𝙄 𝙋𝘼𝙎 𝙍𝙀𝙐𝙎𝙎𝙄 À 𝙏𝙀𝙇𝙀𝘾𝙃𝘼𝙍𝙂𝙀𝙍 𝙇𝘼 𝙑𝙄𝘿𝙀𝙊, 𝙍𝙀𝙀𝙎𝙎𝘼𝙄𝙀 𝙎\'𝙄𝙇 𝙏𝙀 𝙋𝙇𝘼𝙄𝙏',
smsconvert6: '𝙅𝙀 𝙉\'𝘼𝙄 𝙋𝘼𝙎 𝙍𝙀𝙐𝙎𝙎𝙄 À 𝘾𝙊𝙉𝙑𝙀𝙍𝙏𝙄𝙍 𝙏𝘼 𝙉𝙊𝙏𝙀 𝙑𝙊𝘾𝘼𝙇𝙀 𝙀𝙉 𝘼𝙐𝘿𝙄𝙊 | 𝙈𝙋3, 𝙍𝙀𝙀𝙎𝙎𝘼𝙄𝙀 𝙎\'𝙄𝙇 𝙏𝙀 𝙋𝙇𝘼𝙄𝙏',
smsconvert7: '𝙍𝙀𝙋𝙊𝙉𝘿𝙎 À 𝙐𝙉𝙀 𝙑𝙄𝘿𝙀𝙊 𝙊𝙐 𝙐𝙉 𝘼𝙐𝘿𝙄𝙊 𝙋𝙊𝙐𝙍 𝘾𝙊𝙉𝙑𝙀𝙍𝙏𝙄𝙍 𝙀𝙉 𝙉𝙊𝙏𝙀 𝙑𝙊𝘾𝘼𝙇𝙀',
smsconvert8: '𝙅𝙀 𝙉\'𝘼𝙄 𝙋𝘼𝙎 𝙍𝙀𝙐𝙎𝙎𝙄 À 𝙏𝙀𝙇𝙀𝘾𝙃𝘼𝙍𝙂𝙀𝙍 𝙇𝘼 𝙑𝙄𝘿𝙀𝙊, 𝙍𝙀𝙀𝙎𝙎𝘼𝙄𝙀 𝙎\'𝙄𝙇 𝙏𝙀 𝙋𝙇𝘼𝙄𝙏',
smsconvert9: '𝙅𝙀 𝙉\'𝘼𝙄 𝙋𝘼𝙎 𝙍𝙀𝙐𝙎𝙎𝙄 À 𝘾𝙊𝙉𝙑𝙀𝙍𝙏𝙄𝙍 𝘿\'𝘼𝙐𝘿𝙄𝙊 𝙀𝙉 𝙉𝙊𝙏𝙀 𝙑𝙊𝘾𝘼𝙇𝙀, 𝙍𝙀𝙀𝙎𝙎𝘼𝙄𝙀 𝙎\'𝙄𝙇 𝙏𝙀 𝙋𝙇𝘼𝙄𝙏',
smsconvert10: '𝙍𝙀𝙋𝙊𝙉𝘿𝙎 À 𝙐𝙉𝙀 𝙄𝙈𝘼𝙂𝙀 𝙊𝙐 𝙐𝙉𝙀 𝙑𝙄𝘿𝙀𝙊',
smsconvert11: '𝙏𝘼𝙄𝙇𝙇𝙀',
smsconvert12: '𝙀𝙓𝙋𝙄𝙍𝘼𝙏𝙄𝙊𝙉',
smsconvert13: '𝙍𝘼𝘾𝘾𝙊𝙐𝙍𝘾𝙄',
smsconvert14: '𝙍𝙀𝙋𝙊𝙉𝘿𝙎 À 𝙇\'𝘼𝙐𝘿𝙄𝙊 𝙋𝙊𝙐𝙍 𝘾𝙊𝙉𝙑𝙀𝙍𝙏𝙄𝙍 𝙀𝙉 𝙑𝙄𝘿𝙀𝙊',
smsconvert15: '𝙀𝘾𝙍𝙄𝙎 𝙐𝙉 𝙏𝙀𝙓𝙏𝙀 𝙋𝙊𝙐𝙍 𝘾𝙊𝙉𝙑𝙀𝙍𝙏𝙄𝙍 𝙀𝙉 𝙉𝙊𝙏𝙀 𝙑𝙊𝘾𝘼𝙇𝙀\n𝙀𝙓𝙀𝙈𝙋𝙇𝙀',
smsconvert16: '𝙍𝙀𝙋𝙊𝙉𝘿𝙎 À 𝙇\'𝘼𝙐𝘿𝙄𝙊 𝙊𝙐 𝙇𝘼 𝙉𝙊𝙏𝙀 𝙑𝙊𝘾𝘼𝙇𝙀 𝙋𝙊𝙐𝙍 𝙇𝙀 𝙈𝙊𝘿𝙄𝙁𝙄𝙀𝙍, 𝙐𝙏𝙄𝙇𝙄𝙎𝙀 𝘾𝙀𝙏𝙏𝙀 𝘾𝙊𝙈𝙈𝘼𝙉𝘿𝙀',

//herramientas.js
smsAcorta: '𝙀𝙉𝙏𝙍𝙀 𝙐𝙉 𝙇𝙄𝙀𝙉 À 𝙍𝘼𝘾𝘾𝙊𝙐𝙍𝘾𝙄𝙍',
smsAcorta2: (text) => `✅ 𝙍𝙀𝙐𝙎𝙎𝙄 𝘼𝙑𝙀𝘾 𝙎𝙐𝘾𝘾𝙀𝙎\n\n𝙇𝙄𝙀𝙉 𝘿'𝘼𝙑𝘼𝙉𝙏\n*${text}*\n\n𝙇𝙄𝙀𝙉 𝘿𝙀 𝙈𝘼𝙄𝙉𝙏𝙀𝙉𝘼𝙉𝙏`,

//comando +18
smshorny: '𝙀𝙉𝙏𝙍𝙀 𝙐𝙉 𝙇𝙄𝙀𝙉 𝙓𝙉𝙓𝙓 𝙑𝘼𝙇𝙄𝘿𝙀, 𝙀𝙓𝙀𝙈𝙋𝙇𝙀:',
smshorny2: '➤ 𝙋𝘼𝙏𝙄𝙀𝙉𝙏𝙀 𝙋𝙀𝙉𝘿𝘼𝙉𝙏 𝙌𝙐𝙀 𝙇𝘼 𝙑𝙄𝘿𝙀𝙊 𝙀𝙎𝙏 𝙀𝙉𝙑𝙊𝙔𝙀𝙀'
}

export default MID_GB
