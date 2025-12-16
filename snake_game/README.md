# 🐍 Snake Game

Un jeu Snake classique et moderne développé avec Python et Pygame.

![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)
![Pygame](https://img.shields.io/badge/Pygame-2.5+-green.svg)

## 🎮 Description

Un jeu Snake élégant avec une interface graphique moderne, plusieurs niveaux de difficulté, et un système de sauvegarde du meilleur score. Contrôlez le serpent, mangez la nourriture, et essayez de battre votre record !

## ✨ Fonctionnalités

- 🎯 **Menu interactif** avec sélection de difficulté
- ⚙️ **3 niveaux de difficulté**
  - Facile : Vitesse lente (8 FPS) - Bonus +10 points
  - Normal : Vitesse moyenne (12 FPS) - Bonus +15 points
  - Difficile : Vitesse rapide (16 FPS) - Bonus +20 points
- 🏆 **Système de score** avec sauvegarde automatique du meilleur score
- 🎨 **Interface graphique moderne** avec grille et couleurs attrayantes
- 💀 **Écran Game Over** avec statistiques et option de rejouer
- 🎮 **Contrôles fluides** avec les flèches directionnelles
- 📊 **Affichage en temps réel** du score, difficulté et meilleur score

## 🛠️ Installation

### Prérequis

- Python 3.8 ou supérieur
- pip (gestionnaire de paquets Python)

### Étapes d'installation

1. **Naviguer vers le dossier du projet**

```bash
cd snake_game
```

2. **Créer un environnement virtuel** (recommandé)

```bash
python -m venv venv
```

3. **Activer l'environnement virtuel**

- Windows :
```bash
venv\Scripts\activate
```

- Linux/Mac :
```bash
source venv/bin/activate
```

4. **Installer les dépendances**

```bash
pip install -r requirements.txt
```

## 🚀 Lancer le Jeu

```bash
python snake_game.py
```

## 🎮 Comment Jouer

### Menu Principal
- **↑/↓** : Naviguer entre les niveaux de difficulté
- **ESPACE** ou **ENTRÉE** : Démarrer le jeu
- **ESC** : Quitter

### En Jeu
- **↑** : Aller vers le haut
- **↓** : Aller vers le bas
- **←** : Aller vers la gauche
- **→** : Aller vers la droite
- **ESC** : Retour au menu

### Game Over
- **ESPACE** ou **ENTRÉE** : Rejouer
- **ESC** : Retour au menu

### Règles
- 🐍 Contrôlez le serpent avec les flèches directionnelles
- 🍎 Mangez la nourriture rouge pour grandir et gagner des points
- 💥 Évitez de toucher les murs ou votre propre corps
- 🏆 Essayez de battre votre meilleur score !

## 📊 Système de Score

- **Base** : +10 points par nourriture
- **Bonus de difficulté** :
  - Facile : +10 points (total 20/nourriture)
  - Normal : +15 points (total 25/nourriture)
  - Difficile : +20 points (total 30/nourriture)

Le meilleur score est automatiquement sauvegardé dans `high_score.txt`.

## 📦 Structure du Projet

```
snake_game/
│
├── snake_game.py         # Fichier principal du jeu
├── requirements.txt      # Dépendances Python
├── README.md            # Documentation
├── .gitignore           # Fichiers à ignorer
└── high_score.txt       # Meilleur score (généré automatiquement)
```

## 🔧 Technologies Utilisées

- **[Python](https://www.python.org/)** : Langage de programmation
- **[Pygame](https://www.pygame.org/)** : Bibliothèque de développement de jeux

## 🎨 Caractéristiques Techniques

- **Résolution** : 800x600 pixels
- **Grille** : 40x30 cellules (20px par cellule)
- **FPS** : Variable selon la difficulté (8-16 FPS)
- **Palette de couleurs** : Design moderne avec vert, rouge, et jaune

## 🔄 Améliorations Futures

- [ ] Ajout de power-ups (vitesse, invincibilité, etc.)
- [ ] Mode multijoueur local
- [ ] Obstacles sur la carte
- [ ] Effets sonores et musique
- [ ] Thèmes de couleurs personnalisables
- [ ] Tableau des meilleurs scores avec noms
- [ ] Mode sans bordures (téléportation)

## 📝 Licence

Ce projet est à usage éducatif.

## 👨‍💻 Auteur

Projet développé dans le cadre du BUT3 - Cours de Programmation

## 🙏 Remerciements

- La communauté Pygame pour la documentation
- Les joueurs de Snake classique pour l'inspiration

---

**Amusez-vous bien ! 🐍🎮**
