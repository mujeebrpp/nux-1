import { describe, it, expect, jest } from '@jest/globals';
import { of } from 'rxjs';
import { ApiService } from './api.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

describe('ApiService', () => {
  it('builds the health endpoint from the environment API URL', () => {
    const getMock = jest.fn().mockReturnValue(of({}));
    const http = { get: getMock } as unknown as HttpClient;
    const service = new ApiService(http);

    service.getHealth();

    expect(getMock).toHaveBeenCalledWith(`${environment.apiUrl}/health`);
  });

  it('builds the database health endpoint', () => {
    const getMock = jest.fn().mockReturnValue(of({}));
    const http = { get: getMock } as unknown as HttpClient;
    const service = new ApiService(http);

    service.getDatabaseHealth();

    expect(getMock).toHaveBeenCalledWith(`${environment.apiUrl}/health/database`);
  });

  it('creates a user via POST /users', () => {
    const postMock = jest.fn().mockReturnValue(of({}));
    const http = { post: postMock } as unknown as HttpClient;
    const service = new ApiService(http);

    service.createUser({ name: 'Test', email: 'test@example.com', password: 'secret' });

    expect(postMock).toHaveBeenCalledWith(`${environment.apiUrl}/users`, {
      name: 'Test',
      email: 'test@example.com',
      password: 'secret',
    });
  });
});
