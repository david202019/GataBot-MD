import espanol from './espanol.js' //Español
import ingles from './ingles.js' //Ingles
import indonesio from './indonesio.js' //Bahasa Indonesia
import arabe from './arabe.js' //عرب
import portugues from './portugues.js' //Português
import frances from './frances.js' //Français
import hindi from './hindi.js' //language Hindi (india)

export const es = espanol
export const en = ingles
export const id = indonesio
export const ar = arabe
export const pt = portugues
export const hi = hindi

// Lbodiza/bot — surcharges françaises (déc. 2026) : le pack français
// (frances.js, 4000+ lignes) contenait encore des textes espagnols
// (smsMalused, smsRowner, smskick, smsAddB, smsCont, ...). On les
// remplace ici, sans toucher à ce gros fichier. Toutes ces fonctions
// sont appelées sans argument par le code conservé.
const frOverrides = {
  smsRowner: () => '```Cette commande ne peut être utilisée que par moi, le créateur du bot !```',
  smsOwner: () => '```Cette commande ne peut être utilisée que par mon créateur !```',
  smsMods: () => '```Cette commande ne peut être utilisée que par les modérateurs et mon créateur !```',
  smsPremium: () => '```Cette commande est réservée aux utilisateurs premium et à mon créateur ! Pour obtenir Premium, achetez un pass avec #pass premium```',
  smsGroup: () => '```Cette commande ne peut être utilisée que dans les groupes !```',
  smsPrivate: () => '```Cette commande ne peut être utilisée qu\'en privé !```',
  smsUnreg: () => '✅ Plus besoin de t\'inscrire ! L\'inscription a été supprimée : toutes les commandes fonctionnent directement, sans #verify.',
  smsRestrict: () => '```Cette commande est restreinte par mon créateur !```',
  smsSaludo: () => '👋 Salut ! Bienvenue 👋',
  smsWelcome: () => '*╭┈⊰* @subject *⊰┈ ✦*\n*┊✨ BIENVENUE !*\n┊💖 @user\n┊📄 *LIRE LA DESCRIPTION DU GROUPE*\n*╰┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈ ✦*\n' + String.fromCharCode(8206).repeat(850) + '\n@desc',
  smsBye: () => '*╭┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈⊰*\n┊ @user\n┊ *A QUITTÉ LE GROUPE, AU REVOIR !* 😎\n*╰┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈⊰*',
  smsSpromote: () => '*@user EST MAINTENANT ADMIN DE CE GROUPE !*',
  smsSdemote: () => '*@user N\'EST PLUS ADMIN DE CE GROUPE !*',
  smsSdesc: () => '*LA NOUVELLE DESCRIPTION DU GROUPE EST :*\n\n@desc',
  smsSsubject: () => '*LE NOUVEAU NOM DU GROUPE EST :*\n\n@subject',
  smsSicon: () => '*LA PHOTO DU GROUPE A ÉTÉ MODIFIÉE !*',
  smsSrevoke: () => '*C\'EST MAINTENANT LE NOUVEAU LIEN DU GROUPE !*\n\n*@revoke*',
  smsConexionOFF: () => '\n⚠️ CONNEXION FERMÉE (session invalide ou déconnectée). Si le bot ne se reconnecte pas tout seul, reliez-le avec un nouveau code de liaison — ne supprimez le dossier GataBotSession qu\'en dernier recours. ⚠️',
  smsUptime: () => 'En ligne depuis',
  smspurgeOldFiles: () => '\n╭» 🟠 FICHIERS 🟠\n│☁ FICHIERS RÉSIDUELS SUPPRIMÉS\n╰―――――――――――――――――――✤',
  smsMalused: () => '*UTILISEZ LA COMMANDE DE CETTE FAÇON :*',
  smsMalused2: () => '*ÉCRIVEZ CE QUE VOUS CHERCHEZ\nEXEMPLE*',
  smsMalused3: () => '*ENTREZ LE NOM D\'UNE CHANSON POUR OBTENIR LES PAROLES\nEXEMPLE*',
  smsMalError3: () => '```QUELQUE CHOSE S\'EST MAL PASSÉ, SIGNALEZ CETTE COMMANDE AVEC :```\n',
  smsMensError1: () => 'Signaler une erreur',
  smsMensError2: () => 'la commande',
  smsSoloOwner: () => '*CETTE COMMANDE EST RÉSERVÉE AU PROPRIÉTAIRE DU BOT*',
  smsDemott: () => '*NUMÉRO INVALIDE*',
  smsDemott2: () => '*A ÉTÉ PROMU ADMIN*',
  smsDemott3: () => '*A ÉTÉ RÉTROGRADÉ*',
  smskick1: () => '*MENTIONNEZ UN UTILISATEUR POUR L\'EXPULSER :* ',
  smskick2: () => '*A ÉTÉ EXPULSÉ DU GROUPE*',
  smskick3: () => '*JE NE PEUX PAS EXPULSER CET UTILISATEUR*',
  smskick4: () => '*CET UTILISATEUR N\'EST PAS DANS LE GROUPE*',
  smsAddB1: () => '*INVITATION ENVOYÉE*',
  smsAddB2: () => '*IMPOSSIBLE D\'AJOUTER CET UTILISATEUR*',
  smsAddB3: () => '*NUMÉRO INVALIDE*',
  smsAddB4: () => '*AJOUTER UN UTILISATEUR AU GROUPE*',
  smsAddB5: () => '*MENTIONNER TOUT LE MONDE*',
  smsAddB6: () => '*UTILISATEUR AJOUTÉ*',
  smsCont1: () => '*UNE ERREUR EST SURVENUE DANS LE PLUGIN*',
  smsCont2: () => '*PLUGIN :*',
  smsCont3: () => '*EXPÉDITEUR :*',
  smsCont4: () => '*MESSAGE :*',
  smsCont5: () => '*ERREUR :*',
  smsCont6: () => '*SIGNALEZ CE PROBLÈME AU PROPRIÉTAIRE DU BOT*',
  smsCont7: () => '*VOUS N\'AVEZ PAS ASSEZ DE DIAMANTS, ACHETEZ-EN AVEC*',
  smsCont8: () => ' DIAMANTS UTILISÉS',
  smsCont9: () => '*CE PLUGIN NÉCESSITE LE NIVEAU*',
  smsCont10: () => '*VOTRE NIVEAU EST*',
  smsCont11: () => '*POUR VOIR VOTRE NIVEAU, ÉCRIVEZ*',
  smsCont15: () => 'a appelé le bot',
  smsCont16: () => 'avec vidéo',
  smsCont17: () => 'avec audio',
  smsCont18: () => 'et a été bloqué',
  smsCont19: () => '*MESSAGE SUPPRIMÉ*',
  smsCont20: () => 'a supprimé un message',
  smsCont21: () => '*Message récupéré :*',
  smsTex16: () => '*MENU DES AUDIOS*',
  smsTex17: () => '*ÉCOUTEZ LES AUDIOS AVEC LEUR NOM*',
  smsTex18: () => '*AUDIOS DISPONIBLES*',
  smsTex19: () => '*CHOISISSEZ UN AUDIO DANS LA LISTE*',
  smsConfi2: () => 'Bienvenue',
  smsBotonM1: () => 'Menu',
  smsBotonM2: () => 'Menu complet',
  smsBotonM3: () => 'Inventaire',
  smsBotonM4: () => 'Utilisateurs',
  smsBotonM5: () => 'Rôle',
  smsBotonM6: () => 'Niveau',
  smsBotonM7: () => 'Premium',
  smstagaa: () => 'MENTIONNER TOUT LE MONDE'
}

export const fr = {...frances, ...frOverrides}
