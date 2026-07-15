# Trottinette Service

Site de l'atelier de réparation de trottinettes électriques à Genève.
Vite + React 18 + TypeScript, Tailwind CSS 4, React Router 7, Framer Motion, Supabase.

## Démarrage

```bash
npm install
cp .env.example .env   # renseigner les clés Supabase
npm run dev
```

## Scripts

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Vérification TypeScript puis build de production |
| `npm run preview` | Prévisualisation du build |

## Déploiement Vercel (mode démo)

Le site est 100 % statique côté serveur : toutes les données vivent dans le
navigateur (localStorage + BroadcastChannel), aucune variable
d'environnement n'est nécessaire. `vercel.json` contient le rewrite SPA
(toutes les routes vers `index.html`) et `public/robots.txt` bloque
l'indexation tant que la démo n'est pas validée.

1. Créer le dépôt GitHub et pousser le projet :
   `git init && git add . && git commit -m "Demo Trottinette Service"`
   puis `gh repo create trottinette-service --private --source . --push`
2. Sur vercel.com : Add New Project, importer le dépôt. Framework détecté :
   Vite. Build `npm run build`, sortie `dist`. Aucune variable à saisir.
3. Déployer et partager l'URL de preview `*.vercel.app`. Pas de domaine
   définitif avant l'accord du client.

Au passage en production : réactiver l'indexation dans
`public/robots.txt`, remplacer le domaine placeholder de
`public/sitemap.xml`, l'adresse de l'atelier dans `src/lib/constants.ts`
et le lien d'avis Google.

## Structure

```
src/
  components/
    ui/       composants de base (Button, Card, Badge, Input, Textarea, Select, Spinner)
    layout/   Header, Footer, Layout
    booking/  composants du module de réservation (à venir)
    admin/    composants de l'espace admin (à venir)
  pages/      Accueil, Services, Réserver, Contact, Admin
  lib/        client Supabase, utilitaires, constantes de contact
  hooks/      hooks partagés
  types/      types partagés
```
