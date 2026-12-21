import { Component, OnInit, signal } from '@angular/core';
import { ApiService } from '../services/api.service';
import { environment } from '../../environments/environment';
import {
  DatabaseHealthResponse,
  HealthResponse,
} from '../models/api.models';

@Component({
  selector: 'app-home',
  standalone: true,
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class HomeComponent implements OnInit {
  readonly loading = signal(true);
  readonly error = signal('');
  readonly backendReachable = signal<boolean | null>(null);
  readonly databaseReachable = signal<boolean | null>(null);

  readonly apiUrl = environment.apiUrl;
  readonly frontendUrl = environment.frontendUrl;
  readonly environmentName = environment.production ? 'production' : 'development';

  constructor(private readonly api: ApiService) {}

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.getHealth().subscribe({
      next: (response: HealthResponse) => {
        this.backendReachable.set(response.status === 'healthy');
        this.loading.set(false);
        this.checkDatabase();
      },
      error: () => {
        this.backendReachable.set(false);
        this.databaseReachable.set(false);
        this.loading.set(false);
        this.error.set('API unavailable');
      },
    });
  }

  private checkDatabase(): void {
    this.api.getDatabaseHealth().subscribe({
      next: (response: DatabaseHealthResponse) => {
        this.databaseReachable.set(
          response.status === 'healthy' && response.databaseStatus === 'up',
        );
        this.loading.set(false);
      },
      error: () => {
        this.databaseReachable.set(false);
        this.loading.set(false);
      },
    });
  }
}
