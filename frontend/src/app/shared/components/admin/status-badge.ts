import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `
    <span class="badge" [attr.data-status]="status.toLowerCase()">
      {{ status }}
    </span>
  `,
  styles: [`
    /* Colour comes from the shared .badge primitive in styles.scss. */
    :host {
      display: inline-block;
    }
  `],
})
export class StatusBadgeComponent {
  @Input() status = '';
}
