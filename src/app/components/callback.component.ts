import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { AuthService } from '@auth0/auth0-angular';
import { Router } from '@angular/router';
import { PLATFORM_ID } from '@angular/core';
import { Subject, filter, take, takeUntil } from 'rxjs';

@Component({
  selector: 'app-callback',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="app-container">
      <div class="loading-state">
        <div class="loading-text">Completing sign-in...</div>
      </div>
      @if (error) {
        <div class="error-state">
          <div class="error-title">Login callback failed</div>
          <div class="error-sub-message">{{ error }}</div>
        </div>
      }
    </div>
  `,
})
export class CallbackComponent implements OnInit, OnDestroy {
  private platformId = inject(PLATFORM_ID);
  private auth = inject(AuthService, { optional: true });
  private router = inject(Router);
  private destroy$ = new Subject<void>();

  error: string | null = null;

  ngOnInit(): void {
    // Only run callback handling in the browser
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // Guard if AuthService is not available (e.g., during SSR)
    if (!this.auth) {
      this.error = 'AuthService not available';
      return;
    }

    console.log('Callback component initialized');
    console.log('Current URL:', window.location.href);

    // Check if this is actually a callback URL (has code and state params)
    const urlParams = new URLSearchParams(window.location.search);
    const hasCode = urlParams.has('code');
    const hasError = urlParams.has('error');
    
    console.log('URL params - code:', hasCode, 'error:', hasError);

    if (!hasCode && !hasError) {
      console.log('No callback params found, redirecting to home');
      this.router.navigateByUrl('/');
      return;
    }

    // The Auth0 SDK automatically handles callbacks in the AuthService constructor
    // We just need to wait for it to complete and check the auth state
    // Wait for loading to complete
    this.auth.isLoading$
      .pipe(
        filter((isLoading) => !isLoading),
        take(1),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        console.log('Auth loading completed, checking auth state...');
        
        // Check authentication state
        this.auth!.isAuthenticated$
          .pipe(take(1), takeUntil(this.destroy$))
          .subscribe((isAuthenticated) => {
            console.log('Callback - Auth state:', isAuthenticated);
            
            // Also check for errors
            this.auth!.error$
              .pipe(take(1), takeUntil(this.destroy$))
              .subscribe((err) => {
                if (err) {
                  console.error('Auth error:', err);
                  this.error = err.message || 'Authentication failed';
                  setTimeout(() => {
                    this.router.navigateByUrl('/');
                  }, 3000);
                } else if (isAuthenticated) {
                  console.log('Authentication successful, navigating to home...');
                  // Navigate to home page
                  setTimeout(() => {
                    this.router.navigateByUrl('/');
                  }, 500);
                } else {
                  console.error('Authentication failed - user not authenticated');
                  this.error = 'Authentication callback completed but user is not authenticated. Please try logging in again.';
                  setTimeout(() => {
                    this.router.navigateByUrl('/');
                  }, 3000);
                }
              });
          });
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
