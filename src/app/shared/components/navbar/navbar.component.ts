import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService, User } from '../../../core/auth/auth.service';
import { ThemeService, Theme } from '../../../core/services/theme/theme.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly themeService = inject(ThemeService);

  user: User | null = null;
  themes: Theme[] = ['system', 'light', 'dark'];
  showUserDropdown = false;
  showLangDropdown = false;
  isLoading = false;

  ngOnInit() {
    // subscribe to auth changes
    this.authService.currentUser$.subscribe((u) => {
      this.user = u;
    });
  }

  logout() {
    this.isLoading = true;
    const adminToken = sessionStorage.getItem('admin_token');

    if (adminToken) {
      this.authService.stopImpersonation()?.subscribe({
        next: () => {
          console.log('Returned to admin account');
          this.router.navigate(['/admin/dashboard']);
          this.isLoading = false;
        },
        error: (err) => console.error('Failed to stop impersonation', err),
        
      });
      this.isLoading = false;
    } else {
      this.authService.logout();
      this.isLoading = false;
      this.router.navigate(['/login']);
    }
  }

  setTheme(theme: Theme) {
    this.themeService.setTheme(theme);
  }

  toggleDropdown(type: 'user' | 'lang') {
    if (type === 'user') {
      this.showUserDropdown = !this.showUserDropdown;
      this.showLangDropdown = false;
    } else {
      this.showLangDropdown = !this.showLangDropdown;
      this.showUserDropdown = false;
    }
  }
}
