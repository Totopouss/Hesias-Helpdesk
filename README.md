# Hesias Helpdesk

Application de tickets d'incident (projet 4NOD). Node.js, Express, EJS, Prisma + SQLite, Zod, Socket.IO.

# Lancer le projet

```bash
npm install
cp .env.example .env
npm run setup
npm run dev
```

Puis aller sur http://localhost:3000

Attention : `npm run setup` remplit la base avec des données de démo et efface ce qu'il y avait.

# Comptes de démo

| Rôle | Email | Mot de passe |
|---|---|---|
| Admin | admin@hesias.test | Admin1234! |
| Technicien | tech@hesias.test | Tech1234! |
| Utilisateur | alice@hesias.test | User1234! |
| Utilisateur | bob@hesias.test | User1234! |

# API

Il faut être connecté (cookie posé par `/login`).

- `GET /api/tickets`
- `GET /api/tickets/:id`
- `POST /api/tickets`
- `PATCH /api/tickets/:id`
- `POST /api/tickets/:id/comments`
