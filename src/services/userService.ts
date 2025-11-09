import { BaseUserService } from './baseUserService';
import { db } from '../database/db';

export const userService = new BaseUserService(db);
