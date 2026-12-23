import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../../services/api.service';
import { AuthService } from '../../../core/auth/auth.service';
import { ProductCategory, PublicProduct } from '../../../models/api.models';
import { formatPrice } from '../public-utils';

/**
 * NuxWell Supply — the public face of the shop business.
 *
 * Theme: modern storefront. Ink black, paper white, an electric indigo accent
 * and violet gradients. Catalogue-first: filter chips, a product grid and a
 * working bag counter, all driven by the public catalogue endpoint.
 */
@Component({
  selector: 'app-shop-public',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './shop-public.html',
  styleUrl: './shop-public.scss',
})
export class ShopPublicComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);

  products: PublicProduct[] = [];
  categories: ProductCategory[] = [];
  activeCategory = '';
  query = '';
  bagCount = 0;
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

  readonly perks = [
    { title: 'Member pricing', text: 'Every price here is already the member rate.' },
    { title: 'Same-day pickup', text: 'Order before 4pm and collect from the club desk.' },
    { title: 'Easy returns', text: 'Unused gear can be returned within 30 days.' },
  ];

  ngOnInit(): void {
    this.signedIn = this.auth.isAuthenticated();

    this.api.listCatalogue({ limit: 100 }).subscribe({
      next: (res) => {
        this.products = res.data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.errorMsg = 'The store is taking a moment to load. Please try again shortly.';
        this.loading = false;
        this.cdr.markForCheck();
      },
    });

    this.api.listProductCategories({ limit: 50 }).subscribe({
      next: (res) => {
        this.categories = res.data.filter((category) => category.isActive);
        this.cdr.markForCheck();
      },
      error: () => {
        // Category chips are optional; the grid still renders without them.
        this.cdr.markForCheck();
      },
    });
  }

  get visibleProducts(): PublicProduct[] {
    const term = this.query.trim().toLowerCase();
    return this.products.filter((product) => {
      const matchesCategory = !this.activeCategory || product.categoryId === this.activeCategory;
      const matchesTerm =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.sku.toLowerCase().includes(term) ||
        (product.categoryName ?? '').toLowerCase().includes(term);
      return matchesCategory && matchesTerm;
    });
  }

  get categoryName(): string {
    if (!this.activeCategory) return 'All products';
    return this.categories.find((c) => c.id === this.activeCategory)?.name ?? 'All products';
  }

  selectCategory(id: string): void {
    this.activeCategory = id;
  }

  addToBag(product: PublicProduct): void {
    this.bagCount += 1;
    this.lastAdded = product.name;
    this.cdr.markForCheck();
  }

  lastAdded = '';

  price(product: PublicProduct): string {
    return formatPrice(product.price, product.currency);
  }

  stockLabel(product: PublicProduct): string {
    if (product.stockQuantity <= 0) return 'Out of stock';
    if (product.stockQuantity <= 10) return `Only ${product.stockQuantity} left`;
    return 'In stock';
  }
}
