import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-capacity-indicator',
  standalone: true,
  template: `
    <div class="capacity-indicator">
      <div class="capacity-label">
        <span>{{ label }}</span>
        <span class="capacity-value">{{ used }} / {{ total }}</span>
      </div>
      <div class="capacity-track">
        <div
          class="capacity-bar"
          [style.width.%]="percentage"
          [class.capacity-medium]="percentage > 50 && percentage <= 80"
          [class.capacity-high]="percentage > 80"
        ></div>
      </div>
      <div class="capacity-percentage">{{ percentage }}%</div>
    </div>
  `,
  styles: [`
    .capacity-indicator {
      display: flex;
      flex-direction: column;
      gap: var(--s-2);
    }

    .capacity-label {
      display: flex;
      justify-content: space-between;
      gap: var(--s-3);
      font-size: var(--fs-sm);
      color: var(--text-mid);
    }

    .capacity-value {
      font-weight: 600;
      color: var(--text-hi);
      font-family: var(--font-mono);
    }

    .capacity-track {
      height: 8px;
      border-radius: var(--r-full);
      background: var(--bg-inset);
      overflow: hidden;
    }

    .capacity-bar {
      height: 100%;
      border-radius: var(--r-full);
      background: var(--accent);
      transition: width 0.3s ease, background 0.3s ease;
    }

    .capacity-bar.capacity-medium {
      background: var(--warning);
    }

    .capacity-bar.capacity-high {
      background: var(--danger);
    }

    .capacity-percentage {
      font-family: var(--font-mono);
      font-size: var(--fs-xs);
      color: var(--text-lo);
    }
  `],
})
export class CapacityIndicatorComponent {
  @Input() label = '';
  @Input() used = 0;
  @Input() total = 100;

  get percentage(): number {
    return this.total > 0 ? Math.round((this.used / this.total) * 100) : 0;
  }
}
