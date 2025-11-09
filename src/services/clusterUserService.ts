import { v4 as uuidv4 } from 'uuid';
import { User, CreateUserDto, UpdateUserDto } from '../models/user';
import { clusterDb } from '../database/clusterDb';

class ClusterUserService {
  async getAllUsers(): Promise<User[]> {
    return await clusterDb.getAll();
  }

  async getUserById(id: string): Promise<User | undefined> {
    return await clusterDb.getById(id);
  }

  async createUser(createUserDto: CreateUserDto): Promise<User> {
    const newUser: User = {
      id: uuidv4(),
      username: createUserDto.username,
      age: createUserDto.age,
      hobbies: createUserDto.hobbies,
    };

    return await clusterDb.create(newUser);
  }

  async updateUser(id: string, updateUserDto: UpdateUserDto): Promise<User | undefined> {
    const existingUser = await clusterDb.getById(id);
    if (!existingUser) {
      return undefined;
    }

    const updatedUser: User = {
      id: existingUser.id,
      username: updateUserDto.username ?? existingUser.username,
      age: updateUserDto.age ?? existingUser.age,
      hobbies: updateUserDto.hobbies ?? existingUser.hobbies,
    };

    return await clusterDb.update(id, updatedUser);
  }

  async deleteUser(id: string): Promise<boolean> {
    const exists = await clusterDb.exists(id);
    if (!exists) {
      return false;
    }

    return await clusterDb.delete(id);
  }
}

export const clusterUserService = new ClusterUserService();

