export interface HealthResponse {
  success: boolean;
  service: string;
  status: string;
  timestamp: string;
}

export interface DatabaseHealthResponse {
  application: string;
  database: string;
  status: string;
  databaseStatus: string;
  timestamp: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserDto {
  name: string;
  email: string;
  password: string;
  isActive?: boolean;
}

export interface UpdateUserDto {
  name?: string;
  email?: string;
  password?: string;
  isActive?: boolean;
}
