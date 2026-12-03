// All the words on the cards. Add a language by copying `en` (PRs welcome).
export const STRINGS = {
  en: {
    locale: 'en-US',
    intro: { kicker: 'Your {year}', title: ['in Claude Code,', 'Wrapped.'], sub: '{prompts} prompts. {sessions} sessions. Let’s unwrap it.', tap: 'Tap or press → to start' },
    volume: { kicker: 'You typed', unit: 'prompts', line: 'across {sessions} sessions and {days} active days.', foot: 'Claude answered with {tools} tool calls.' },
    project: { rank: '#1', kicker: 'Your most played project', line: '{prompts} prompts over {days} days', none: 'Your home folder', others: 'Also on repeat' },
    model: { kicker: 'Your top artist', label: 'Total tokens', share: '{share}% of everything you burned' },
    phrases: { title: 'Your top prompts', played: 'typed {n}×', empty: 'You never repeat yourself.', emptySub: 'Not a single prompt typed twice. Respect.' },
    tools: { title: 'Your top genres', sub: 'What Claude did the most for you', calls: '{n} calls' },
    tokens: { kicker: 'Tokens used', mantra: 'All because you said “make no mistakes” {n}×.', novels: 'Claude wrote back ~{novels} novels’ worth of text.', cache: '{cache}% of it was re-read from cache.' },
    clock: { kicker: 'Prime time', day: 'Favourite day', streak: 'Longest streak', streakVal: '{n} days in a row', best: 'Biggest day', bestVal: '{n} prompts on {date}' },
    dna: { title: 'Your prompt DNA', avg: 'words per prompt', context: 'give files, paths or code', questions: 'are questions', go: 'are just “ok / continue”', polite: 'say please or thanks', plan: 'in plan mode', interrupts: 'interruptions (Esc!)' },
    persona: { kicker: 'Your Claude Code persona', because: 'Why: {reason}' },
    personas: {
      architect: ['The Architect', 'You plan before you build.', '{v}% of your prompts in plan mode'],
      speedrunner: ['The Speedrunner', 'Five words max. Claude figures out the rest.', '{v}% of prompts under 6 words'],
      novelist: ['The Novelist', 'Your prompts have chapters.', '{v} words per prompt on average'],
      nightshift: ['The Night Shift', 'Your best ideas show up after midnight.', '{v}% of prompts between midnight and 5 am'],
      diplomat: ['The Diplomat', 'Please and thank you. Every. Single. Time.', '{v}% of prompts are polite'],
      perfectionist: ['The Perfectionist', 'Esc, Esc, “no, not like that”.', '{v} interruptions and mantras'],
      conductor: ['The Conductor', 'Why do it yourself when you can spawn agents?', '{v} subagents launched'],
      explorer: ['The Explorer', 'One project was never going to be enough.', '{v} different projects'],
      debugger: ['The Debugger', '“It still doesn’t work” is your love language.', '{v}% of prompts report a bug'],
      builder: ['The Builder', 'Steady, balanced, shipping.', '{v} prompts, no extremes'],
    },
    age: { kicker: 'Your prompting age', unit: 'years old', how: 'From length, context, plan mode, questions and relaunches. 100% unscientific.',
      tiers: ['You prompt like a kid ordering at a drive-thru.', 'Teen energy: short, vague, confident.', 'Solid. A few more file paths and you’re senior.', 'Senior engineer. You give context and it shows.', 'Wise elder. You write specs, not prompts.'] },
    outro: { title: 'Your {year} Wrapped', prompts: 'Prompts', days: 'Active days', tokens: 'Tokens', model: 'Top model', persona: 'Persona', age: 'Prompting age', cta: 'Get yours', note: 'Unofficial. Made from your local Claude Code history. Nothing left your machine.' },
    ui: { prev: 'Previous', next: 'Next', pause: 'Pause', play: 'Play', png: 'Download card', all: 'Download all', hide: 'Hide project names', show: 'Show project names', hidden: 'project' },
    weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    hour: (h) => `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`,
    compact: ['K', 'M', 'B', 'T'],
  },
  fr: {
    locale: 'fr-FR',
    intro: { kicker: 'Ton année {year}', title: ['dans Claude Code,', 'Wrapped.'], sub: '{prompts} prompts. {sessions} sessions. On déballe tout.', tap: 'Touche ou → pour commencer' },
    volume: { kicker: 'Tu as tapé', unit: 'prompts', line: 'en {sessions} sessions, sur {days} jours actifs.', foot: 'Claude a répondu avec {tools} appels d’outils.' },
    project: { rank: 'N° 1', kicker: 'Ton projet le plus écouté', line: '{prompts} prompts sur {days} jours', none: 'Ton dossier perso', others: 'Aussi en boucle' },
    model: { kicker: 'Ton artiste préféré', label: 'Tokens au total', share: '{share} % de tout ce que tu as brûlé' },
    phrases: { title: 'Tes prompts préférés', played: 'tapé {n}×', empty: 'Tu ne te répètes jamais.', emptySub: 'Pas un seul prompt tapé deux fois. Respect.' },
    tools: { title: 'Tes genres préférés', sub: 'Ce que Claude a le plus fait pour toi', calls: '{n} appels' },
    tokens: { kicker: 'Tokens utilisés', mantra: 'Tout ça parce que tu as dit « make no mistakes » {n}×.', novels: 'Claude t’a écrit l’équivalent de ~{novels} romans.', cache: '{cache} % relus depuis le cache.' },
    clock: { kicker: 'Heure de pointe', day: 'Jour préféré', streak: 'Plus longue série', streakVal: '{n} jours d’affilée', best: 'Plus gros jour', bestVal: '{n} prompts le {date}' },
    dna: { title: 'L’ADN de tes prompts', avg: 'mots par prompt', context: 'citent fichiers, chemins ou code', questions: 'sont des questions', go: 'sont juste « ok / continue »', polite: 'disent merci ou stp', plan: 'en mode plan', interrupts: 'interruptions (Échap !)' },
    persona: { kicker: 'Ton personnage Claude Code', because: 'Pourquoi : {reason}' },
    personas: {
      architect: ['L’Architecte', 'Tu planifies avant de construire.', '{v} % de tes prompts en mode plan'],
      speedrunner: ['Le Speedrunner', 'Cinq mots max. Claude devine le reste.', '{v} % de prompts de moins de 6 mots'],
      novelist: ['Le Romancier', 'Tes prompts ont des chapitres.', '{v} mots par prompt en moyenne'],
      nightshift: ['L’Équipe de nuit', 'Tes meilleures idées arrivent après minuit.', '{v} % de prompts entre minuit et 5 h'],
      diplomat: ['Le Diplomate', 'Merci, s’il te plaît. À. Chaque. Fois.', '{v} % de prompts polis'],
      perfectionist: ['Le Perfectionniste', 'Échap, Échap, « non, pas comme ça ».', '{v} interruptions et mantras'],
      conductor: ['Le Chef d’orchestre', 'Pourquoi le faire toi-même quand tu peux lancer des agents ?', '{v} sous-agents lancés'],
      explorer: ['L’Explorateur', 'Un seul projet, ça n’allait jamais suffire.', '{v} projets différents'],
      debugger: ['Le Débogueur', '« Ça marche toujours pas » est ton langage de l’amour.', '{v} % de prompts signalent un bug'],
      builder: ['Le Bâtisseur', 'Régulier, équilibré, tu livres.', '{v} prompts, aucun excès'],
    },
    age: { kicker: 'Ton âge de prompteur', unit: 'ans', how: 'Calculé sur la longueur, le contexte, le mode plan, les questions et les relances. 100 % pas scientifique.',
      tiers: ['Tu promptes comme un enfant qui commande au drive.', 'Énergie d’ado : court, flou, sûr de toi.', 'Solide. Quelques chemins de fichiers de plus et tu passes senior.', 'Ingénieur senior. Tu donnes du contexte, et ça se voit.', 'Sage ancien. Tu écris des specs, pas des prompts.'] },
    outro: { title: 'Ton Wrapped {year}', prompts: 'Prompts', days: 'Jours actifs', tokens: 'Tokens', model: 'Modèle n° 1', persona: 'Personnage', age: 'Âge de prompteur', cta: 'Fais le tien', note: 'Non officiel. Calculé depuis ton historique Claude Code local. Rien n’a quitté ta machine.' },
    ui: { prev: 'Précédent', next: 'Suivant', pause: 'Pause', play: 'Lecture', png: 'Télécharger la carte', all: 'Tout télécharger', hide: 'Masquer les projets', show: 'Afficher les projets', hidden: 'projet' },
    weekdays: ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
    hour: (h) => `${h} h`,
    compact: [' k', ' M', ' Md', ' T'],
  },
};

export function pickLang(wanted) {
  const raw = (wanted || process.env.LC_ALL || process.env.LANG || Intl.DateTimeFormat().resolvedOptions().locale || 'en').toLowerCase();
  return raw.startsWith('fr') ? 'fr' : 'en';
}

export const fill = (s, vars = {}) => String(s).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
