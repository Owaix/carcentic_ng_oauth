import { Routes } from '@angular/router';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./components/home.component').then(m => m.HomeComponent)
    },
    {
        path: 'callback',
        loadComponent: () => import('./components/callback.component').
            then(m => m.CallbackComponent)
    }
];
