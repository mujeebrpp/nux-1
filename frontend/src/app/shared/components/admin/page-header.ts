import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-head">
      <div class="header-content">
        <h1 class="page-title">{{ title }}</h1>
        @if (subtitle) {
          <p class="page-sub">{{ subtitle }}</p>
        }
      </div>
      <div class="page-actions">
        <ng-content select="[actions]"></ng-content>
      </div>
    </div>
  `,
  styles: [`
    .page-head {
      margin-bottom: var(--s-5);
    }

    .header-content {
      min-width: 0;
    }

    .page-actions:empty {
      display: none;
    }

    @media (max-width: 767px) {
      .page-actions {
        width: 100%;
      }
    }
  `],
})
export class PageHeaderComponent {
  @Input() title = '';
  @Input() subtitle?: string;
}
