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
          [class.capacity-high]="percentage > 80"
          [class.capacity-medium]="percentage > 50 && percentage <= 80"
        ></div>
      </div>
      <div class="capacity-percentage">{{ percentage }}%</div>
    </div>
  `,
  styles: [`
    .capacity-indicator {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }
    .capacity-label {
      display: flex;
      justify-content: space-between;
      font-size: 0.85rem;
      color: #475569;
    }
    .capacity-value {
      font-weight: 600;
      color: #111827;
    }
    .capacity-track {
      height: 8px;
      background: #e2e8f0;
      border-radius: 4px;
      overflow: hidden;
    }
    .capacity-bar {
      height: 100%;
      background: #2563eb;
      transition: width 0.3s ease;
    }
    .capacity-bar.capacity-medium {
      background: #d97706;
    }
    .capacity-bar.capacity-high {
      background: #dc2626;
    }
    .capacity-percentage {
      font-size: 0.8rem;
      font-weight: 600;
      color: #64748b;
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
