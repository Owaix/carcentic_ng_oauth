import { mergeApplicationConfig, ApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';
import { provideAuth0 } from '@auth0/auth0-angular';
import { environment } from '../environments/environment';

const serverConfig: ApplicationConfig = {
  providers: [
    // Ensure SSR uses server routes so callback renders on client only
    provideServerRendering(withRoutes(serverRoutes)),
    // Provide Auth0 on the server to satisfy DI for AuthService
    provideAuth0({
      domain: environment.auth0.domain,
      clientId: environment.auth0.clientId,
      authorizationParams: {
        redirect_uri: '/callback',
        audience: 'https://carcentric-api.local'  // <-- important!

      }
      // Do not set browser-only options here (cacheLocation/useRefreshTokens)
    })
  ]
};

export const config = mergeApplicationConfig(appConfig, serverConfig);
