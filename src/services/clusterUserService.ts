import { BaseUserService } from './baseUserService';
import { clusterDb } from '../database/clusterDb';

export const clusterUserService = new BaseUserService(clusterDb);
