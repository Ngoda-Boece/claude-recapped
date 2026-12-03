<div align="center">

<img src="docs/hero.png" alt="Cartes de prompt-wrapped" width="100%">

# prompt-wrapped

**Ton année dans Claude Code, façon Wrapped.**<br>
Pas seulement des tokens : tes prompts les plus tapés, l'ADN de tes prompts, ton personnage et ton *âge de prompteur*.

```sh
npx github:Ngoda-Boece/prompt-wrapped --lang fr
```

Une commande, moins d’une minute, 12 cartes au format story dans ton navigateur.

[English](README.md) · [Français](README.fr.md)

</div>

---

## Pourquoi

`/usage` et `/stats` disent *combien*. Personne ne te dit *comment* tu utilises Claude Code.

prompt-wrapped lit l'historique que Claude Code garde déjà sur ta machine et en fait une story façon Wrapped : projet le plus « écouté », modèle préféré, prompts que tu répètes (`continue`…), outils les plus utilisés, heure de pointe, plus longue série, ADN de tes prompts, personnage (L'Architecte, Le Speedrunner, L'Équipe de nuit…), âge de prompteur et une carte résumé à partager.

Chaque carte s'exporte en **PNG 1080×1920**, prête pour une story Instagram ou TikTok.

## Options

| Option | Par défaut | |
|---|---|---|
| `--year <aaaa\|all>` | année en cours | Année à déballer |
| `--lang <en\|fr>` | langue du système | Langue des cartes |
| `--out <fichier>` | `./prompt-wrapped-<année>.html` | Fichier de sortie |
| `--dir <chemin>` | `$CLAUDE_CONFIG_DIR` ou `~/.claude` | Dossier de Claude Code |
| `--json` | | Affiche les statistiques en JSON |
| `--no-open` | | N'ouvre pas le navigateur |

## Vie privée

- **Rien ne quitte ta machine** : aucun appel réseau, aucune télémétrie, aucun compte.
- **Zéro dépendance** : du Node simple, lisible en dix minutes.
- **Mode partage** : le bouton *Masquer les projets* cache les noms de tes projets avant l'export.

## Comment c'est calculé

Voir la [section anglaise](README.md#how-the-numbers-are-computed) et [`src/analyze.js`](src/analyze.js). Le personnage et l'âge de prompteur sont des clins d'œil, mais calculés sur de vraies mesures : longueur des prompts, contexte donné, mode plan, questions, relances.

<sub>Projet de fan non officiel, sans lien avec Anthropic ni Spotify. Les images de démo utilisent des données fictives.</sub>
