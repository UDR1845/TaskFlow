import { InjectionToken } from '@angular/core';

/**
 * URL base de la API. Por defecto es relativa ('/api'):
 *  - en desarrollo, `ng serve` la redirige al backend con proxy.conf.json;
 *  - en Docker, nginx la redirige al servicio `api`.
 */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => '/api'
});
