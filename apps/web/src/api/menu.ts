import { apiRequest } from './client';
import type { MenuItem } from '../types/api';

export const getMenu = () => apiRequest<MenuItem[]>('/api/menu');
