import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { provideAuth0 } from '@auth0/auth0-angular';
import { mergeApplicationConfig } from '@angular/core';
import { environment } from './environments/environment';
import { App } from './app/app';

// Safely get the redirect URI, only in browser context
const getRedirectUri = (): string => {
  if (typeof window !== 'undefined' && window.location) {
    return window.location.origin + '/callback';
  }
  return '/callback'; // Fallback for SSR
};

const auth0Config = mergeApplicationConfig(appConfig, {
  providers: [
    provideAuth0({
      domain: environment.auth0.domain,
      clientId: environment.auth0.clientId,
      authorizationParams: {
        redirect_uri: getRedirectUri(),
        audience: 'https://carcentric-api.local'  // <-- important!

      },
      cacheLocation: 'localstorage',
      useRefreshTokens: true,
      skipRedirectCallback: false, // Let SDK detect and handle the redirect callback
      httpInterceptor: {
        allowedList: [
          {
            uri: '*',
            tokenOptions: {
              authorizationParams: {
                audience: 'https://carcentric-api.local'  // <-- important!
              }
            }
          }
        ]
      }
    })
  ]
});

bootstrapApplication(App, auth0Config).catch((err) =>
  console.error(err)
);