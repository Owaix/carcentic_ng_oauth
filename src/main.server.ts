import { BootstrapContext, bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { config } from './app/app.config.server';

// SSR polyfill: some libraries may reference `location`.
// Provide a minimal stub to avoid ReferenceError on the server.
if (typeof (globalThis as any).location === 'undefined') {
    (globalThis as any).location = { href: '', origin: '', search: '', hash: '' };
}

const bootstrap = (context: BootstrapContext) =>
    bootstrapApplication(App, config, context);

export default bootstrap;
