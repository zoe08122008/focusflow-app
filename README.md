# 🌟 FocusFlow — Application TDAH/Dyslexie pour enfants

Application web mobile-responsive pour aider les enfants atteints de TDAH et/ou dyslexie à améliorer leur concentration, leur prononciation et leur organisation quotidienne.

---

## 🚀 Démarrage rapide

```bash
# 1. Installer les dépendances
cd focusflow-app
npm install

# 2. Lancer l'application (mode développement)
npm run dev
# → http://localhost:3000

# 3. Build de production
npm run build
```

L'application s'ouvre sur `http://localhost:3000`.

## 🌐 Utilisation sur téléphone en données mobiles (4G/5G)

Un téléphone en 4G/5G ne peut pas ouvrir `localhost` directement.  
Pour tester l'app depuis l'extérieur (sans Wi-Fi local), utilisez un tunnel HTTPS :

```bash
# 1. Démarrer le serveur Vite accessible réseau local
npm run dev:mobile

# 2. Dans un autre terminal, publier une URL publique
npm run share:mobile
```

Le terminal affiche une URL du type `https://xxxxx.loca.lt`.  
Ouvrez cette URL sur le téléphone en données mobiles.

Sous Windows, vous pouvez aussi lancer directement `start-mobile.bat`.

Notes importantes :
- Gardez les deux terminaux ouverts pendant le test.
- En développement, l'URL de tunnel peut changer à chaque relance.
- Pour un usage permanent, déployez le build sur Vercel/Netlify/Firebase Hosting.

> **Note :** L'application est conçue pour mobile (max-width 480px). Pour la meilleure expérience, utilisez les outils développeur de Chrome pour simuler un smartphone (F12 → Responsive).

---

## 📱 Fonctionnalités

### 1. 🎯 Score Focus (0–100/jour)
Calculé automatiquement selon :
- ⏱️ **Pomodoros complétés** (max 60 pts)
- ✅ **Tâches finies** (max 24 pts)
- 🌙 **Qualité du sommeil** (0/5/10 pts)
- 😌 **Niveau d'agitation** inversé (max 6 pts)

### 2. 🔤 Dictées Interactives Visuelles
- 500+ mots français organisés par catégorie (b/d, b/p, oi, ou, on, an...)
- Affichage XXL avec zoom × 1,4
- **5 couleurs** pour les sons difficiles
- Enregistrement voix + analyse de prononciation (score 0–100)
- Lecture normale et ralentie (TTS)

### 3. 📖 Phrases Anti-Confusion
- 15 phrases avec sons colorés (b/d/p/q mis en évidence)
- Audio synchronisé
- Quiz après écoute avec feedback immédiat

### 4. 🎵 Chansons Phonologiques
- 20 comptines françaises
- Karaoké visuel avec ligne en surbrillance
- Enregistrement pour comparer
- Mots cibles mis en évidence en jaune

### 5. ⏱️ Timer Pomodoro Enfant
- **8 min travail / 2 min pause** (adapté TDAH)
- Cercle animé SVG + sons (Web Audio API)
- Compteur de sessions 🍅
- Liste des tâches intégrée

### 6. ✅ Checklist Matin/Soir
- Matin : Se laver, Déjeuner, Dents, S'habiller, Cartable
- Soir : Devoirs, Ranger, Dents, Cartable demain, Lecture
- Gamifié : sons et animations ⭐ à chaque item coché
- Quiz sommeil le soir (qualité, durée, récupération)

### 7. 🌿 Zone Calme
- **3 exercices de respiration** : Retour au calme (4-2-6), Cohérence (4-4-4-4), Ventre doux (5-2-5)
- 5 cycles de respiration guidés avec cercle animé
- **4 sons ambiants** : Blanc, Pluie, Vagues, Silence (Web Audio)

### 8. 📊 Dashboard Parents
- Graphiques hebdomadaires (recharts) : score focus, pomodoros, agitation
- Meilleur jour, moyenne semaine, séries
- Historique des scores de prononciation
- Conseils TDAH/Dyslexie personnalisés
- **Export PDF** (`window.print()`)
- Alertes si 3 jours score < 30

### 9. 🆓 Application 100% Gratuite
- Toutes les fonctionnalités sont incluses sans abonnement
- Aucun écran de paiement
- Aucun verrou premium

---

## 🛠️ Configuration Firebase (optionnel)

1. Créer un projet sur [Firebase Console](https://console.firebase.google.com)
2. Activer **Authentication** (Email/Password) et **Firestore**
3. Copier la config dans `src/services/firebase.js` :

```javascript
const firebaseConfig = {
  apiKey: "votre-api-key",
  authDomain: "votre-app.firebaseapp.com",
  projectId: "votre-app",
  storageBucket: "votre-app.appspot.com",
  messagingSenderId: "123456789",
  appId: "votre-app-id"
};
```

4. Installer Firebase :
```bash
npm install firebase
```

> Sans Firebase, l'application fonctionne entièrement avec **localStorage**.

---

## 💳 Paiement

Le module paiement a été retiré. L'application est entièrement gratuite.

---

## 🎤 Reconnaissance vocale (Web Speech API)

L'application utilise l'API native du navigateur :
- ✅ **Fonctionne** sur Chrome/Chromium (Desktop + Android)
- ⚠️ **Partiel** sur Safari (iOS 15+)
- ❌ **Non supporté** sur Firefox (sans extension)

Aucune clé API requise pour la reconnaissance vocale de base.

---

## 📁 Structure du projet

```
src/
├── App.js                    # Router principal (React Router v6)
├── App.css                   # Styles globaux + animations
├── context/
│   └── AppContext.js         # État global (useReducer + localStorage)
├── data/
│   ├── words.js              # 500+ mots français (b/d/p/oi/ou...)
│   ├── phrases.js            # 15 phrases anti-confusion
│   └── songs.js              # 20 comptines phonologiques
├── services/
│   ├── firebase.js           # Intégration Firebase (optionnelle)
│   └── speech.js             # Web Speech API wrapper
├── components/
│   ├── Navbar.js             # Navigation bas d'écran (5 onglets)
│   └── Confetti.js           # Animation confetti (Canvas)
└── screens/
    ├── Onboarding.js         # Assistant de configuration (4 étapes)
    ├── Home.js               # Tableau de bord enfant
    ├── Pronunciation.js      # Onglets : Dictées / Phrases / Chansons
    ├── DicteeTab.js          # Onglet aperçu dictées
    ├── Dictee.js             # Dictée interactive (plein écran)
    ├── PhrasesTab.js         # Phrases avec sons colorés
    ├── SongsTab.js           # Karaoké phonologique
    ├── Pomodoro.js           # Timer Pomodoro enfant
    ├── Checklist.js          # Checklist matin/soir gamifiée
    ├── CalmZone.js           # Zone calme (respiration + sons)
    ├── ParentDashboard.js    # Dashboard parents avec graphiques
    # (Pas de module paiement)
```

---

## 🎨 Design System

Couleurs principales :
- 🟢 **Vert** `#4caf50` — Succès, focus, nature
- 🟡 **Jaune** `#ffeb3b` — Énergie, attention, accent
- 🔵 **Bleu** `#2196f3` — Calme, prononciation
- 🟠 **Orange** `#ff9800` — Pomodoro, actions
- 🟣 **Violet** `#7e57c2` — Parents, tableau de bord

Couleurs des sons pour la dyslexie :
- `b` → 🔴 Rouge
- `d` → 🔵 Bleu
- `p` → 🟣 Violet
- `t` → 🟠 Orange
- `oi` → 🟢 Vert

---

## 📋 Scripts disponibles

```bash
npm run dev      # Mode développement (localhost:3000)
npm run dev:mobile # Mode développement accessible réseau local
npm run share:mobile # URL publique HTTPS pour test 4G/5G
npm run build    # Build de production (dossier build/)
npm run preview  # Prévisualiser le build de production
```

---

## 🔧 Dépendances principales

| Paquet | Version | Usage |
|--------|---------|-------|
| react | 18.2.0 | Framework UI |
| react-router-dom | 6.10.0 | Navigation |
| recharts | 2.6.2 | Graphiques dashboard |
| vite | 4.5.x | Build toolchain (Node v24 compatible) |
| @vitejs/plugin-react | 4.x | Support JSX pour Vite |

---

## 🤝 Contribution

Ce projet est conçu pour les enfants avec TDAH et dyslexie.
Les contributions sont les bienvenues, notamment :
- 📝 Plus de mots/phrases/comptines
- 🌍 Traductions (EN, ES, DE...)
- ♿ Améliorations d'accessibilité
- 🎮 Nouveaux jeux éducatifs

---

## 📄 Licence

MIT — Libre d'utilisation, de modification et de distribution.

---

*Fait avec ❤️ pour aider les enfants extraordinaires.*
