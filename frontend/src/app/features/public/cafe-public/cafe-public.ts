import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../core/auth/auth.service';
import { MenuCategory, MenuItem } from '../../../models/api.models';
import { formatPrice } from '../public-utils';

interface MenuSection {
  category: MenuCategory;
  items: MenuItem[];
}

/**
 * NuxWell Brew Bar — the public face of the cafe business.
 *
 * Theme: warm editorial. Cream paper, espresso ink, a terracotta accent and a
 * serif display face. The menu is rendered as a printed menu with dotted
 * leaders, not as a dashboard table.
 */
@Component({
  selector: 'app-cafe-public',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cafe-public.html',
  styleUrl: './cafe-public.scss',
})
export class CafePublicComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);

  private categories: MenuCategory[] = [];
  private items: MenuItem[] = [];

  sections: MenuSection[] = [];
  highlights: MenuItem[] = [];
  loading = true;
  errorMsg = '';
  heroFailed = false;
  signedIn = false;

  /**
   * Optional hero photograph. Left null so the page renders its own CSS art
   * without a broken image request; point it at a file under /images to swap
   * the artwork for a photo.
   */
  readonly heroImage: string | null = null;

  readonly facts = [
    { value: '3', label: 'Single origins on rotation' },
    { value: '40', label: 'Seats across the terrace' },
    { value: '7–9', label: 'Kitchen hours, every day' },
  ];

  readonly hours = [
    { day: 'Monday – Friday', time: '07:00 – 21:00' },
    { day: 'Saturday', time: '08:00 – 22:00' },
    { day: 'Sunday', time: '08:00 – 20:00' },
  ];

  ngOnInit(): void {
    this.signedIn = this.auth.isAuthenticated();

    this.api.listMenuCategories({ limit: 50 }).subscribe({
      next: (res) => {
        this.categories = res.data;
        this.rebuildMenu();
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMsg = 'The menu is taking a moment to load. Please try again shortly.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });

    this.api.listItems({ limit: 100 }).subscribe({
      next: (res) => {
        this.items = res.data.filter((item) => item.isActive && item.isAvailable);
        this.rebuildMenu();
        this.cdr.markForCheck();
      },
      error: () => {
        if (!this.errorMsg) {
          this.errorMsg = 'The menu is taking a moment to load. Please try again shortly.';
        }
        this.loading = false;
        this.cdr.markForCheck();
      },
    });
  }

  private rebuildMenu(): void {
    this.sections = this.categories
      .filter((category) => category.isActive)
      .map((category) => ({
        category,
        items: this.items.filter((item) => item.categoryId === category.id),
      }))
      .filter((section) => section.items.length > 0);
    this.highlights = this.items.slice(0, 3);
    this.loading = false;
  }

  price(item: MenuItem): string {
    return formatPrice(item.price, item.currency);
  }
}
