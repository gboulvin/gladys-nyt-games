# NYT Games

Statistiques NYT Wordle, Spelling Bee et Connections : séries, parties jouées.

Intégration cloud, utilisable dans le monde entier. Elle lit vos statistiques sur le service de jeux du New York Times, comme l'intégration « NYT Games » de Home Assistant.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **NYT Games** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur : l'intégration apparaît dans la liste.

## Configuration

1. Connectez-vous à [nytimes.com](https://www.nytimes.com) dans votre navigateur.
2. Ouvrez les outils de développement (F12), puis **Stockage** (ou **Application**) > **Cookies** > `https://www.nytimes.com`, et copiez la valeur du cookie `NYT-S`.
3. Collez-la dans le champ **Cookie NYT-S** de l'intégration et enregistrez. La valeur est stockée comme un secret et jamais écrite dans les logs.
4. Cliquez sur **Tester la connexion**. Le cookie finit par expirer : collez-en un nouveau quand l'intégration indique qu'il est refusé.

L'**intervalle de rafraîchissement** (5 minutes minimum, 15 par défaut) règle la fréquence de lecture des statistiques.

## Utilisation

Ouvrez l'onglet Découverte et ajoutez les trois appareils : **NYT Wordle**, **NYT Spelling Bee** et **NYT Connections**. Leurs fonctionnalités sont des compteurs en lecture seule :

- Wordle et Connections : série en cours, meilleure série, parties jouées, parties gagnées.
- Spelling Bee : grilles commencées, mots trouvés, pangrammes trouvés.

## Scènes et tableaux de bord

- **Déclencheurs** : _Partie jouée_ (une nouvelle partie a été vue, avec `game`, `games_played`, `current_streak`) et _Série perdue_ (la série Wordle ou Connections a baissé, avec `game`, `previous_streak`). Ils se déclenchent au rafraîchissement qui voit le changement, jamais juste après un redémarrage.
- **Action** : _Rafraîchir les stats NYT Games_ lit un jeu ou tous les jeux tout de suite et renvoie le nombre de jeux rafraîchis et les deux séries. Elle ne déclenche pas de déclencheur : le prochain rafraîchissement régulier s'en charge.
- **Widget** : _NYT Games_ affiche en direct les séries Wordle et Connections et les mots Spelling Bee, avec un bouton de rafraîchissement.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-nyt-games/issues).
