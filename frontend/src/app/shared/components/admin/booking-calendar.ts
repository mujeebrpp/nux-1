import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-booking-calendar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="booking-calendar">
      <div class="calendar-header">
        <h3>{{ title }}</h3>
        <div class="calendar-nav">
          <button class="nav-btn" (click)="prev()">‹</button>
          <span class="current-month">{{ currentDate | date:'MMMM yyyy' }}</span>
          <button class="nav-btn" (click)="next()">›</button>
        </div>
      </div>
      <div class="calendar-grid">
        <div class="calendar-weekday" *ngFor="let d of weekdays">{{ d }}</div>
        <div class="calendar-day" *ngFor="let day of days" [class.today]="isToday(day)" [class.has-booking]="day.hasBooking">
          {{ day.day }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .booking-calendar {
      border: 1px solid #e2e8f0;
      border-radius: 0.5rem;
      background: #fff;
      padding: 1rem;
    }
    .calendar-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }
    .calendar-header h3 {
      margin: 0;
      font-size: 1rem;
      color: #111827;
    }
    .calendar-nav {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .nav-btn {
      background: none;
      border: 1px solid #cbd5e1;
      border-radius: 0.25rem;
      padding: 0.25rem 0.5rem;
      cursor: pointer;
      font-size: 1rem;
      color: #475569;
    }
    .nav-btn:hover {
      background: #f8fafc;
    }
    .current-month {
      font-weight: 600;
      color: #111827;
    }
    .calendar-grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 0.25rem;
    }
    .calendar-weekday {
      text-align: center;
      font-size: 0.75rem;
      font-weight: 600;
      color: #64748b;
      padding: 0.5rem 0;
    }
    .calendar-day {
      aspect-ratio: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8rem;
      color: #475569;
      border-radius: 0.25rem;
    }
    .calendar-day.today {
      background: #2563eb;
      color: #fff;
    }
    .calendar-day.has-booking {
      background: #dbeafe;
      color: #1e40af;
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
    return date.day === today.getDate() &&
      this.currentDate.getMonth() === today.getMonth() &&
      this.currentDate.getFullYear() === today.getFullYear();
  }
}
