import { BaseUserController } from './baseUserController';
import { clusterUserService } from '../services/clusterUserService';

export const clusterUserController = new BaseUserController(clusterUserService);
