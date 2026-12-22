import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `
    <span class="status-badge" [class]="'status-' + status.toLowerCase()">
      {{ status }}
    </span>
  `,
  styles: [`
    .status-badge {
      display: inline-flex;
      align-items: center;
      padding: 0.25rem 0.6rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }
    .status-badge.status-active,
    .status-badge.status-confirmed,
    .status-badge.status-completed,
    .status-badge.status-approved,
    .status-badge.status-ready,
    .status-badge.status-paid {
      background: #d1fae5;
      color: #065f46;
    }
    .status-badge.status-pending,
    .status-badge.status-scheduled,
    .status-badge.status-limited,
    .status-badge.status-partial {
      background: #fef3c7;
      color: #92400e;
    }
    .status-badge.status-inactive,
    .status-badge.status-cancelled,
    .status-badge.status-rejected,
    .status-badge.status-refunded,
    .status-badge.status-no_show {
      background: #fecaca;
      color: #991b1b;
    }
    .status-badge.status-failed,
    .status-badge.status-error {
      background: #fecaca;
      color: #991b1b;
    }
    .status-badge.status-unavailable {
      background: #e2e8f0;
      color: #334155;
    }
  `],
})
export class StatusBadgeComponent {
  @Input() status = '';
}
