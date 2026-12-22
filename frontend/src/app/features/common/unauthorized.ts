import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="page">
      <h1>Not authorized</h1>
      <p>Your account does not have permission to view this page.</p>
      <a routerLink="/dashboard">Return to dashboard</a>
    </div>
  `,
  styles: [
    `
      .page { max-width: 420px; margin: 4rem auto; padding: 0 1rem; }
      h1 { font-size: 1.5rem; margin-bottom: 0.5rem; }
      p { color: #4b5563; margin-bottom: 1rem; }
      a { color: #2563eb; text-decoration: none; }
      a:hover { text-decoration: underline; }
    `,
  ],
})
export class UnauthorizedComponent {}
