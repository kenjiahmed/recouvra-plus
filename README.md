# Recouvra+ API

API de gestion du recouvrement - Backend REST API pour la gestion des clients, factures impayées et actions de recouvrement.

## 🚀 Technologies

- **Runtime**: Node.js 22
- **Framework**: Express.js
- **Base de données**: MongoDB avec Mongoose
- **Authentification**: JWT (JSON Web Tokens)
- **Validation**: Joi
- **Documentation**: Swagger/OpenAPI
- **Tests**: Jest

## 📁 Structure du Projet

```
Recouvra+/
├── config/              # Configuration files
│   ├── database.js      # MongoDB connection
│   └── swagger.js       # Swagger documentation config
├── controllers/         # Business logic
│   ├── auth.controller.js
│   ├── user.controller.js
│   ├── client.controller.js
│   ├── invoice.controller.js
│   ├── payment.controller.js
│   ├── recovery.controller.js
│   └── stats.controller.js
├── middleware/          # Custom middleware
│   ├── auth.js          # JWT authentication
│   ├── authorize.js     # Role-based authorization
│   ├── validate.js      # Joi validation
│   └── errorHandler.js  # Global error handler
├── models/              # Mongoose schemas
│   ├── User.js
│   ├── Client.js
│   ├── Invoice.js
│   ├── Payment.js
│   └── RecoveryAction.js
├── routes/              # API routes
│   ├── auth.routes.js
│   ├── user.routes.js
│   ├── client.routes.js
│   ├── invoice.routes.js
│   ├── payment.routes.js
│   ├── recovery.routes.js
│   └── stats.routes.js
├── validations/         # Joi validation schemas
│   └── index.js
├── utils/               # Helper functions
│   ├── apiResponse.js   # Standard response format
│   └── appError.js      # Custom error class
├── tests/               # Jest tests
│   └── setup.js
├── .env.example         # Environment variables template
├── .gitignore
├── jest.config.js
├── package.json
└── server.js            # Application entry point
```

## 🔧 Installation

1. **Cloner le repository**
   ```bash
   git clone <repository-url>
   cd Recouvra+
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```

3. **Configurer les variables d'environnement**
   ```bash
   cp .env.example .env
   ```
   Puis éditer le fichier `.env` avec vos configurations.

4. **Démarrer MongoDB**
   Assurez-vous que MongoDB est installé et en cours d'exécution localement ou configurez une URI MongoDB Atlas.

5. **Démarrer le serveur**
   ```bash
   # Mode développement (avec nodemon)
   npm run dev

   # Mode production
   npm start
   ```

## 📚 Documentation API

Une fois le serveur démarré, accédez à la documentation Swagger à l'adresse:
```
http://localhost:5000/api-docs
```

## 🧪 Tests

Exécuter les tests unitaires:
```bash
# Lancer tous les tests
npm test

# Lancer les tests en mode watch
npm run test:watch
```

## 🔐 Rôles Utilisateurs

L'API supporte trois rôles:
- **Agent**: Gestion basique des clients et factures
- **Manager**: Toutes les permissions de l'agent + gestion des actions de recouvrement
- **Admin**: Accès complet incluant la gestion des utilisateurs

## 📋 Fonctionnalités

- ✅ Authentification JWT
- ✅ Gestion des utilisateurs avec rôles
- ✅ Gestion des clients
- ✅ Suivi des factures impayées
- ✅ Enregistrement des paiements manuels
- ✅ Suivi des actions de recouvrement
- ✅ Statistiques et rapports

## 🛡️ Sécurité

- Helmet.js pour les en-têtes de sécurité HTTP
- Rate limiting pour prévenir les abus
- Validation des données avec Joi
- Hachage des mots de passe avec bcrypt
- Tokens JWT avec expiration

## 📝 Format de Réponse API

Toutes les réponses de l'API suivent un format standard:

**Succès:**
```json
{
  "success": true,
  "message": "Message de succès",
  "data": { ... },
  "statusCode": 200
}
```

**Erreur:**
```json
{
  "success": false,
  "message": "Message d'erreur",
  "statusCode": 400,
  "errors": [ ... ]
}
```

## 🤝 Contribution

1. Fork le projet
2. Créer une branche pour votre fonctionnalité (`git checkout -b feature/AmazingFeature`)
3. Commit vos changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

ISC
