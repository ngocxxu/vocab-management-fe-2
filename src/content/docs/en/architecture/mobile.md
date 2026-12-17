# Mobile app

## Overview

The mobile app is an Expo app for phones. It uses React Native and TypeScript. It gets data from the same backend API as the web app. It sends Auth0 access tokens to that API.

The app uses React Navigation for screens, React Query for data from the server, and NativeWind for styles.

## How it works

- **Screens.** A stack of screens holds sign-in and sign-up. After sign-in, a tab bar shows `Dashboard`, `Library`, `VocabTrainer` and `Settings`. The `VocabTrainer` tab is a placeholder.
- **Requests.** An axios interceptor adds the access token to each request as an `Authorization` header.
- **Backend check.** The backend checks the Auth0 token on each protected route. It finds your user record by the Auth0 issuer and subject. A new user may not have a record yet.

## Key files

- `src/lib/axios.ts`: adds the token to each request.
- `src/services/api.ts`: the backend routes the app calls.
- `src/navigation/AppNavigator.tsx`: the sign-in and main screens.

## Related pages

- [Overview](/docs/architecture/overview)
- [Backend](/docs/architecture/backend)
- [Browser extension](/docs/architecture/extension)
