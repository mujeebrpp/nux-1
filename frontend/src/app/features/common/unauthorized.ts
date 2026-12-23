import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="page unauthorized">
      <div class="panel">
        <span class="panel-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24">
            <path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z" />
            <path d="M12 9v4M12 16.2v.2" />
          </svg>
        </span>
        <h1 class="page-title">Not authorized</h1>
        <p class="page-sub">
          Your account does not have permission to view this page. Ask an administrator if you
          think this is wrong.
        </p>
        <div class="panel-actions">
          <a class="btn btn-primary" routerLink="/dashboard">Return to dashboard</a>
          <a class="btn" routerLink="/login">Switch account</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .unauthorized {
      display: grid;
      place-items: center;
      min-height: 70vh;
    }

    .panel {
      max-width: 460px;
      padding: var(--s-6) var(--s-5);
      border: 1px solid var(--border);
      border-radius: var(--r-xl);
      background: var(--bg-surface);
      box-shadow: var(--shadow-md);
      text-align: center;
    }

    .panel-icon {
      display: grid;
      place-items: center;
      width: 56px;
      height: 56px;
      margin: 0 auto var(--s-4);
      border-radius: var(--r-lg);
      background: var(--warning-soft);
      color: var(--warning);
    }

    .panel-icon svg {
      width: 28px;
      height: 28px;
      fill: none;
      stroke: currentColor;
      stroke-width: 1.6;
      stroke-linecap: round;
      stroke-linejoin: round;
    }

    .page-sub {
      margin: var(--s-2) auto var(--s-5);
    }

    .panel-actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: var(--s-2);
    }
  `],
})
export class UnauthorizedComponent {}
