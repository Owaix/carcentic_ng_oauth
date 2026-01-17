import { Component, inject } from '@angular/core';
import { AuthService } from '@auth0/auth0-angular';

@Component({
  selector: 'app-logout-button',
  standalone: true,
  template: `
    <button
      (click)="logout()"
      class="button logout"
    >
      Log Out
    </button>
  `
})
export class LogoutButtonComponent {
  private auth = inject(AuthService, { optional: true });

  logout(): void {
    this.auth?.logout({ 
      logoutParams: { 
        returnTo: typeof window !== 'undefined' ? window.location.origin : undefined 
      } 
    });
  }
}