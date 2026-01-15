import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent {
  @Input() isSidebarOpen = false;
  @Input() isCollapsed = true;
  @Output() collapseToggle = new EventEmitter<boolean>();

  isMobile = false;
  isOpen: Record<string, boolean> = {};
  activePopup: string | null = null;

  constructor(public auth: AuthService, private router: Router) {}

  ngOnInit() {
    this.checkScreenSize();
    window.addEventListener('resize', () => this.checkScreenSize());
  }

  toggleCollapse() {
    this.isCollapsed = !this.isCollapsed;
    this.collapseToggle.emit(this.isCollapsed);
  }

  toggleSidebar() {
    this.isSidebarOpen = !this.isSidebarOpen;
  }

  checkScreenSize() {
    this.isMobile = window.innerWidth < 1024;
  }

  toggleDropdown(menu: string) {
    if (this.isCollapsed) {
      this.isCollapsed = false; // auto-uncollapse when clicking dropdown
      this.collapseToggle.emit(this.isCollapsed);
    }
    this.isOpen[menu] = !this.isOpen[menu];
  }

  isActiveGroup(paths: string[]): boolean {
    return paths.some(path => this.router.url.includes(path));
  }

  openPopup(menu: string) {
    if (this.isCollapsed) this.activePopup = menu;
  }

  closePopup() {
    if (this.isCollapsed) this.activePopup = null;
  }
}
