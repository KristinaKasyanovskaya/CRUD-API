import { v4 as uuidv4 } from 'uuid';
import { User, CreateUserDto, UpdateUserDto } from '../models/user';

interface DatabaseInterface {
  getAll(): Promise<User[]>;
  getById(_: string): Promise<User | undefined>;
  create(_: User): Promise<User>;
  update(_: string, __: User): Promise<User | undefined>;
  delete(_: string): Promise<boolean>;
  exists(_: string): Promise<boolean>;
}

export class BaseUserService {
  constructor(private readonly database: DatabaseInterface) {}

  async getAllUsers(): Promise<User[]> {
    return await this.database.getAll();
  }

  async getUserById(id: string): Promise<User | undefined> {
    return await this.database.getById(id);
  }

  async createUser(createUserDto: CreateUserDto): Promise<User> {
    const newUser: User = {
      id: uuidv4(),
      username: createUserDto.username,
      age: createUserDto.age,
      hobbies: createUserDto.hobbies,
    };

    return await this.database.create(newUser);
  }

  async updateUser(id: string, updateUserDto: UpdateUserDto): Promise<User | undefined> {
    const existingUser = await this.database.getById(id);
    if (!existingUser) {
      return undefined;
    }

    const updatedUser: User = {
      id: existingUser.id,
      username: updateUserDto.username ?? existingUser.username,
      age: updateUserDto.age ?? existingUser.age,
      hobbies: updateUserDto.hobbies ?? existingUser.hobbies,
    };

    return await this.database.update(id, updatedUser);
  }

  async deleteUser(id: string): Promise<boolean> {
    const exists = await this.database.exists(id);
    if (!exists) {
      return false;
    }

    return await this.database.delete(id);
  }
}

