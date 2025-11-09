import { BaseUserController } from './baseUserController';
import { userService } from '../services/userService';

export const userController = new BaseUserController(userService);
