import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { Subject } from 'rxjs';
import { HomeComponent } from './home';
import { ApiService } from '../services/api.service';
import {
  DatabaseHealthResponse,
  HealthResponse,
} from '../models/api.models';

describe('HomeComponent', () => {
  let health$: Subject<HealthResponse>;
  let database$: Subject<DatabaseHealthResponse>;
  let api: { getHealth: jest.Mock; getDatabaseHealth: jest.Mock };
  let component: HomeComponent;

  beforeEach(() => {
    health$ = new Subject<HealthResponse>();
    database$ = new Subject<DatabaseHealthResponse>();
    api = {
      getHealth: jest.fn(() => health$.asObservable()),
      getDatabaseHealth: jest.fn(() => database$.asObservable()),
    };
    component = new HomeComponent(api as unknown as ApiService);
  });

  it('starts in the loading state', () => {
    expect(component.loading()).toBe(true);
    expect(component.backendReachable()).toBeNull();
    expect(component.databaseReachable()).toBeNull();
  });

  it('reports a healthy backend', () => {
    component.ngOnInit();
    health$.next({
      success: true,
      service: 'nestjs-backend',
      status: 'healthy',
      timestamp: new Date().toISOString(),
    });

    expect(component.backendReachable()).toBe(true);
    expect(component.error()).toBe('');
  });

  it('reports a healthy database', () => {
    component.ngOnInit();
    health$.next({
      success: true,
      service: 'nestjs-backend',
      status: 'healthy',
      timestamp: new Date().toISOString(),
    });
    database$.next({
      application: 'nestjs-backend',
      database: 'postgresql',
      status: 'healthy',
      databaseStatus: 'up',
      timestamp: new Date().toISOString(),
    });

    expect(component.databaseReachable()).toBe(true);
    expect(component.loading()).toBe(false);
  });

  it('reports an unavailable API when the health request fails', () => {
    component.ngOnInit();
    health$.error(new Error('network down'));

    expect(component.backendReachable()).toBe(false);
    expect(component.databaseReachable()).toBe(false);
    expect(component.error()).toBe('API unavailable');
    expect(component.loading()).toBe(false);
  });

  it('exposes the configured URLs and the environment name', () => {
    expect(component.apiUrl).toBe('https://api.nux.localdev/api');
    expect(component.frontendUrl).toBe('https://app.nux.localdev');
    expect(component.environmentName).toBe('development');
  });
});
