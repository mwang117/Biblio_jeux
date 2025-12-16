# 📝 IA Résumé de Texte

Une application web élégante de résumé automatique de texte utilisant l'intelligence artificielle.

![Python](https://img.shields.io/badge/Python-3.8+-blue.svg)
![Streamlit](https://img.shields.io/badge/Streamlit-1.28+-red.svg)
![Transformers](https://img.shields.io/badge/Transformers-4.30+-yellow.svg)

## 🎯 Description

Cette application utilise des modèles de traitement du langage naturel (NLP) pré-entraînés pour générer automatiquement des résumés de textes. Elle est construite avec Streamlit pour une interface utilisateur intuitive et utilise le modèle `facebook/bart-large-cnn` de Hugging Face.

## ✨ Fonctionnalités

- 🤖 **Résumé automatique** utilisant l'IA (modèle BART)
- 📊 **Statistiques en temps réel** : nombre de mots, caractères, taux de compression
- 📋 **Exemples pré-remplis** pour tester rapidement l'application
- ⚙️ **Paramètres personnalisables** : longueur min/max du résumé
- 🎨 **Interface moderne** et intuitive avec Streamlit
- 🚀 **Gestion des textes longs** avec découpage automatique en chunks
- 💾 **Cache du modèle** pour des performances optimales

## 🛠️ Installation

### Prérequis

- Python 3.8 ou supérieur
- pip (gestionnaire de paquets Python)

### Étapes d'installation

1. **Cloner ou télécharger le projet**

```bash
cd resume_ia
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

> ⚠️ **Note** : La première installation peut prendre quelques minutes car elle télécharge les bibliothèques PyTorch et Transformers.

## 🚀 Utilisation

### Lancer l'application

```bash
streamlit run app.py
```

L'application s'ouvrira automatiquement dans votre navigateur par défaut à l'adresse `http://localhost:8501`.

### Utiliser l'application

1. **Choisir un exemple** ou coller votre propre texte dans la zone de texte
2. **Ajuster les paramètres** dans la barre latérale (optionnel)
   - Longueur maximale du résumé
   - Longueur minimale du résumé
3. **Cliquer sur "✨ Résumer"**
4. **Consulter le résumé** et les statistiques générées

### Tester le module Python directement

Vous pouvez également tester la fonction de résumé directement :

```bash
python summarizer.py
```

## 📦 Structure du Projet

```
resume_ia/
│
├── app.py                 # Interface Streamlit
├── summarizer.py          # Logique de résumé IA
├── requirements.txt       # Dépendances Python
├── README.md             # Documentation
└── .gitignore            # Fichiers à ignorer par Git
```

## 🔧 Technologies Utilisées

- **[Streamlit](https://streamlit.io/)** : Framework pour créer des applications web en Python
- **[Transformers](https://huggingface.co/transformers/)** : Bibliothèque de Hugging Face pour les modèles NLP
- **[PyTorch](https://pytorch.org/)** : Framework de deep learning
- **[BART](https://huggingface.co/facebook/bart-large-cnn)** : Modèle de résumé pré-entraîné par Facebook

## 💡 Conseils d'Utilisation

- Le modèle fonctionne **mieux avec des textes en anglais**
- Pour les textes en français, les résultats peuvent varier
- Les textes longs (>1000 caractères) sont automatiquement divisés en chunks
- Le premier lancement peut être lent (téléchargement du modèle ~1.6 GB)
- Le modèle est mis en cache après le premier chargement

## 🔄 Améliorations Futures

- [ ] Support de modèles multilingues (français, espagnol, etc.)
- [ ] Export du résumé en PDF
- [ ] Historique des résumés
- [ ] Choix entre plusieurs modèles
- [ ] API REST pour intégration externe

## 📝 Licence

Ce projet est à usage éducatif.

## 👨‍💻 Auteur

Projet développé dans le cadre du BUT3 - Cours d'Intelligence Artificielle

## 🙏 Remerciements

- [Hugging Face](https://huggingface.co/) pour les modèles pré-entraînés
- [Streamlit](https://streamlit.io/) pour le framework web
- La communauté open-source pour les bibliothèques utilisées
