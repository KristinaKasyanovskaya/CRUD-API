import { v4 as uuidv4 } from 'uuid';
import { User, CreateUserDto, UpdateUserDto } from '../models/user';
import { db } from '../database/db';

class UserService {
  async getAllUsers(): Promise<User[]> {
    return await db.getAll();
  }

  async getUserById(id: string): Promise<User | undefined> {
    return await db.getById(id);
  }

  async createUser(createUserDto: CreateUserDto): Promise<User> {
    const newUser: User = {
      id: uuidv4(),
      username: createUserDto.username,
      age: createUserDto.age,
      hobbies: createUserDto.hobbies,
    };

    return await db.create(newUser);
  }

  async updateUser(id: string, updateUserDto: UpdateUserDto): Promise<User | undefined> {
    const existingUser = await db.getById(id);
    if (!existingUser) {
      return undefined;
    }

    const updatedUser: User = {
      id: existingUser.id,
      username: updateUserDto.username ?? existingUser.username,
      age: updateUserDto.age ?? existingUser.age,
      hobbies: updateUserDto.hobbies ?? existingUser.hobbies,
    };

    return await db.update(id, updatedUser);
  }

  async deleteUser(id: string): Promise<boolean> {
    const exists = await db.exists(id);
    if (!exists) {
      return false;
    }

    return await db.delete(id);
  }
}

export const userService = new UserService();

