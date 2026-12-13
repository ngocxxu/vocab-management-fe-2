# Mobile app

## Overview

The mobile app is an Expo app for phones. It uses React Native and TypeScript. It gets data from the same backend API as the web app. It does not use Auth0. It signs users in with Supabase.

The app uses React Navigation for screens, React Query for data from the server, and NativeWind for styles.

## How it works

- **Screens.** A stack of screens holds sign-in and sign-up. After sign-in, a tab bar shows `Dashboard`, `Library`, `VocabTrainer` and `Settings`. The `VocabTrainer` tab is a placeholder.
- **Email and password.** The app calls the backend route `/auth/signin`. The backend signs in with Supabase and returns the session tokens.
- **Google.** The app starts Google sign-in with Supabase directly.
- **Session.** The Supabase client saves the session on the phone and refreshes it automatically.
- **Requests.** An axios interceptor adds the access token to each request as an `Authorization` header.
- **Backend check.** While the move to Auth0 is in progress, the backend still accepts Supabase tokens on protected routes. The backend finds your user record by the Supabase user ID. A new user may not have a record yet.

## Key files

- `src/lib/supabase.ts`: creates the Supabase client.
- `src/lib/axios.ts`: adds the token to each request.
- `src/features/auth/hooks/useSupabaseAuth.ts`: Google sign-in and session handling.
- `src/services/api.ts`: the backend routes the app calls.
- `src/navigation/AppNavigator.tsx`: the sign-in and main screens.

## Related pages

- [Overview](/docs/architecture/overview)
- [Backend](/docs/architecture/backend)
- [Browser extension](/docs/architecture/extension)
