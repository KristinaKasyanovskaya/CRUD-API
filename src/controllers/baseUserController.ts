import * as http from 'http';
import { CreateUserDto, UpdateUserDto, User } from '../models/user';
import { validate as uuidValidate } from 'uuid';

const parseBody = async (req: http.IncomingMessage): Promise<Record<string, unknown>> => {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
};

interface UserServiceInterface {
  getAllUsers(): Promise<User[]>;
  getUserById(_: string): Promise<User | undefined>;
  createUser(_: CreateUserDto): Promise<User>;
  updateUser(_: string, __: UpdateUserDto): Promise<User | undefined>;
  deleteUser(_: string): Promise<boolean>;
}

export class BaseUserController {
  constructor(private readonly userService: UserServiceInterface) {}

  async getAll(_req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
    try {
      const users = await this.userService.getAllUsers();
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(users));
    } catch {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ message: 'Internal server error' }));
    }
  }

  async getById(
    _req: http.IncomingMessage,
    res: http.ServerResponse,
    id: string
  ): Promise<void> {
    try {
      if (!uuidValidate(id)) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ message: 'Invalid userId (not uuid)' }));
        return;
      }

      const user = await this.userService.getUserById(id);
      if (!user) {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ message: 'User not found' }));
        return;
      }

      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(user));
    } catch {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ message: 'Internal server error' }));
    }
  }

  async create(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
    try {
      const body = await parseBody(req);

      if (!body.username || !body.age || !body.hobbies) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            message: 'Required fields are missing (username, age, hobbies)',
          })
        );
        return;
      }

      if (
        typeof body.username !== 'string' ||
        typeof body.age !== 'number' ||
        !Array.isArray(body.hobbies)
      ) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            message: 'Invalid data types for fields',
          })
        );
        return;
      }

      const createUserDto: CreateUserDto = {
        username: body.username,
        age: body.age,
        hobbies: body.hobbies,
      };

      const newUser = await this.userService.createUser(createUserDto);
      res.statusCode = 201;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(newUser));
    } catch {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ message: 'Internal server error' }));
    }
  }

  async update(
    req: http.IncomingMessage,
    res: http.ServerResponse,
    id: string
  ): Promise<void> {
    try {
      if (!uuidValidate(id)) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ message: 'Invalid userId (not uuid)' }));
        return;
      }

      const body = await parseBody(req);

      if (body.username !== undefined && typeof body.username !== 'string') {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ message: 'Invalid data type for username' }));
        return;
      }

      if (body.age !== undefined && typeof body.age !== 'number') {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ message: 'Invalid data type for age' }));
        return;
      }

      if (body.hobbies !== undefined && !Array.isArray(body.hobbies)) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ message: 'Invalid data type for hobbies' }));
        return;
      }

      const updateUserDto: UpdateUserDto = {
        username: body.username,
        age: body.age,
        hobbies: body.hobbies,
      };

      const updatedUser = await this.userService.updateUser(id, updateUserDto);
      if (!updatedUser) {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ message: 'User not found' }));
        return;
      }

      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(updatedUser));
    } catch {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ message: 'Internal server error' }));
    }
  }

  async delete(
    _req: http.IncomingMessage,
    res: http.ServerResponse,
    id: string
  ): Promise<void> {
    try {
      if (!uuidValidate(id)) {
        res.statusCode = 400;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ message: 'Invalid userId (not uuid)' }));
        return;
      }

      const deleted = await this.userService.deleteUser(id);
      if (!deleted) {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ message: 'User not found' }));
        return;
      }

      res.statusCode = 204;
      res.end();
    } catch {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ message: 'Internal server error' }));
    }
  }
}

