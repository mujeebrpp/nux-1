import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-booking-calendar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="booking-calendar">
      <div class="calendar-header">
        <h3 class="calendar-title">{{ title }}</h3>
        <div class="calendar-nav">
          <button class="nav-btn" type="button" (click)="prev()" aria-label="Previous month">‹</button>
          <span class="current-month">{{ currentDate | date: 'MMMM yyyy' }}</span>
          <button class="nav-btn" type="button" (click)="next()" aria-label="Next month">›</button>
        </div>
      </div>
      <div class="calendar-grid">
        <div class="calendar-weekday" *ngFor="let d of weekdays">{{ d }}</div>
        <div
          class="calendar-day"
          *ngFor="let day of days"
          [class.today]="isToday(day)"
          [class.has-booking]="day.hasBooking"
        >
          {{ day.day }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .booking-calendar {
      padding: var(--s-4);
      border: 1px solid var(--border);
      border-radius: var(--r-lg);
      background: var(--bg-surface);
      box-shadow: var(--shadow-xs);
    }

    .calendar-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--s-2);
      margin-bottom: var(--s-4);
    }

    .calendar-title {
      margin: 0;
      font-size: var(--fs-md);
    }

    .calendar-nav {
      display: flex;
      align-items: center;
      gap: var(--s-2);
    }

    .nav-btn {
      display: grid;
      place-items: center;
      width: 32px;
      height: 32px;
      padding: 0;
      border: 1px solid var(--border-strong);
      border-radius: var(--r-sm);
      background: var(--bg-surface);
      color: var(--text-mid);
      font-size: var(--fs-md);
      line-height: 1;
      cursor: pointer;
      transition: background 0.16s ease, color 0.16s ease;
    }

    .nav-btn:hover {
      background: var(--bg-subtle);
      color: var(--text-hi);
    }

    .current-month {
      min-width: 8.5ch;
      font-family: var(--font-display);
      font-weight: 600;
      font-size: var(--fs-base);
      text-align: center;
    }

    .calendar-grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 3px;
    }

    .calendar-weekday {
      padding: 0.35rem 0;
      color: var(--text-lo);
      font-family: var(--font-mono);
      font-size: 0.62rem;
      font-weight: 500;
      letter-spacing: 0.08em;
      text-align: center;
      text-transform: uppercase;
    }

    .calendar-day {
      aspect-ratio: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: var(--r-xs);
      color: var(--text-mid);
      font-size: var(--fs-sm);
      font-weight: 500;
    }

    .calendar-day.has-booking {
      background: var(--info-soft);
      color: var(--info);
    }

    .calendar-day.today {
      background: var(--accent);
      color: #fff;
      font-weight: 600;
    }

    @media (min-width: 768px) {
      .calendar-grid {
        gap: 4px;
      }

      .calendar-day {
        font-size: var(--fs-base);
      }
    }
  `],
})
export class BookingCalendarComponent {
  @Input() title = 'Calendar';
  currentDate = new Date();
  weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  days: any[] = [];

  constructor() {
    this.generateDays();
  }

  generateDays() {
    const year = this.currentDate.getFullYear();
    const month = this.currentDate.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days: any[] = [];
    for (let i = 0; i < firstDay; i++) {
      days.push({ day: '', hasBooking: false });
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ day: i, hasBooking: i % 7 === 0 });
    }
    this.days = days;
  }

  prev() {
    this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() - 1, 1);
    this.generateDays();
  }

  next() {
    this.currentDate = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 1);
    this.generateDays();
  }

  isToday(date: any): boolean {
    const today = new Date();
    return (
      date.day === today.getDate() &&
      this.currentDate.getMonth() === today.getMonth() &&
      this.currentDate.getFullYear() === today.getFullYear()
    );
  }
}
