# EventHub : frontend (connexion, inscription, profil)

## Lancer

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # tests en mode watch (q pour quitter)
npm run test:run   # tests une seule fois
npm run build      # vérification TypeScript + build
npm run lint
```

Compte de démo : `ada@eventhub.fr` / `Motdepasse1!`
Il n'y a pas encore de back-end : les données sont gérées par `InMemoryAuthGateway`, avec une latence simulée de 400 ms.

## Routes (React Router)

| URL | Page | Accès |
|---|---|---|
| `/login` | Connexion | visiteurs uniquement (connecté => `/profile`) |
| `/register` | Inscription | visiteurs uniquement (connecté => `/profile`) |
| `/profile` | Mon profil | connecté uniquement (sinon => `/login`) |
| toute autre URL | => `/profile` | |

Après une connexion ou une inscription réussie, la redirection est automatique : la garde `GuestOnly` voit l'utilisateur dans le store. Même principe à la déconnexion avec `RequireAuth`.

## Architecture

Même rangement que les modules du cours (`app/components`, `app/tests`, `main.ts` à la racine) :

```
src/modules/
├── app/          main.ts (singleton App + dépendances), components/ (AppWrapper, Layout, AppRouter), tests/
├── store/        store Redux, Dependencies, createAppAsyncThunk
├── testing/      createTestStore, renderWithStore (store de test + MemoryRouter)
└── auth/
    ├── auth.model.ts              AuthModel (User, LoginForm, RegisterForm, ProfileForm)
    ├── auth.gateways.ts           LoginGateway, RegisterGateway, ProfileGateway (1 méthode chacune)
    ├── in-memory-auth.gateway.ts  fausse API en mémoire
    ├── auth.slice.ts              utilisateur connecté, loggedOut, selectCurrentUser
    ├── password.rules.ts          PasswordRule, PasswordPolicy et les 5 règles du mot de passe
    ├── form.rules.ts              fonctions PURES : « le formulaire peut être soumis »
    ├── usecases/                  thunks login / register / updateProfile (gateway injectée via extra)
    ├── hooks/                     presenters : useLogin, useRegister, useProfile
    ├── components/                LoginPage, RegisterPage, ProfilePage, PasswordCriteria
    └── tests/
```

### SOLID

- **S** : règles, use cases, accès aux données et affichage sont dans des fichiers séparés.
- **O** : chaque critère du mot de passe est un objet `PasswordRule` (une seule méthode `check`).
  `PasswordPolicy` reçoit la liste des règles dans son constructeur. Pour ajouter un critère, on écrit une
  nouvelle règle et on l'ajoute à la liste : `PasswordPolicy` et les règles existantes ne sont jamais modifiées.
  Même principe que `ModeLivraison` / `CalculateurLivraison` dans le cours.
- **L** : il n'y a pas d'héritage dans le projet (React privilégie la composition). On respecte Liskov
  à travers les contrats : `InMemoryAuthGateway` et les mocks `vi.fn()` sont interchangeables,
  et un test de contrat vérifie que chaque `PasswordRule` renvoie un booléen sans lever d'exception.
- **I** : une interface = une méthode : `LoginGateway`, `RegisterGateway`, `ProfileGateway`.
  Chaque use case ne dépend que de ce qu'il utilise, et chaque test ne mocke qu'une seule méthode.
  `InMemoryAuthGateway` implémente les trois (comme `Multifonction` dans le cours).
- **D** : les use cases dépendent de ces interfaces, injectées dans les thunks (`extraArgument`).
  Pour passer à un vrai back-end, il suffit d'écrire des gateways Http et de les brancher dans `main.ts`.

Autres choix :
- Les composants ne font qu'afficher : la logique est dans les hooks, et les règles dans des fonctions pures.
- Double sécurité : le bouton est désactivé, et le use case revérifie quand même avant d'appeler la gateway.

## Ce que testent les tests

| Exigence | Où |
|---|---|
| 1) Inscription impossible tant que tous les champs ne sont pas remplis | `form.rules.test.ts`, `RegisterPage.test.tsx` (« champs obligatoires ») |
| 2) Mot de passe : 12 caractères min., majuscule, minuscule, chiffre, caractère spécial `+=%#/*!?,.` | `password.rules.test.ts` (dont extension O et test de contrat), `PasswordCriteria.test.tsx`, `RegisterPage.test.tsx` (« critères du mot de passe ») |
| 3) La page profil permet de mettre à jour les données | `ProfilePage.test.tsx`, `auth.usecases.test.ts` (« updateProfile ») |
| Connexion | `LoginPage.test.tsx`, `auth.usecases.test.ts` (« login ») |
| Routes, redirections et parcours complets | `app/tests/AppRouter.test.tsx` |

Niveaux de test : fonctions pures (sans `render`), use cases (vrai store + gateway en mémoire),
composants (Testing Library + user-event + gateway mockée avec `vi.fn()`), intégration.
