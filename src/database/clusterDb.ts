import cluster from 'cluster';
import { User } from '../models/user';
import { v4 as uuidv4 } from 'uuid';

class ClusterDatabase {
  private localCache: Map<string, User> = new Map();
  private pendingRequests: Map<string, { resolve: Function; reject: Function }> = new Map();

  constructor() {
    if (cluster.isWorker && process) {
      process.on('message', (message: any) => {
        if (message.type === 'DB_SYNC') {
          this.handleSync(message);
        } else if (message.type === 'DB_RESULT') {
          this.handleResult(message);
        }
      });
    }
  }

  private handleSync(message: any) {
    switch (message.operation) {
      case 'create':
      case 'update':
        this.localCache.set(message.data.id, message.data);
        break;
      case 'delete':
        this.localCache.delete(message.data.id);
        break;
    }
  }

  private handleResult(message: any) {
    const pending = this.pendingRequests.get(message.requestId);
    if (pending) {
      pending.resolve(message.result);
      this.pendingRequests.delete(message.requestId);
    }
  }

  private async sendToMaster(operation: string, data: any): Promise<any> {
    if (!cluster.isWorker || !process.send) {
      throw new Error('Not in worker process');
    }

    const requestId = uuidv4();

    return new Promise((resolve, reject) => {
      this.pendingRequests.set(requestId, { resolve, reject });

      process.send!({
        type: 'DB_OPERATION',
        operation,
        data,
        requestId,
      });

      setTimeout(() => {
        if (this.pendingRequests.has(requestId)) {
          this.pendingRequests.delete(requestId);
          reject(new Error('Database operation timeout'));
        }
      }, 5000);
    });
  }

  async getAll(): Promise<User[]> {
    if (!cluster.isWorker) {
      return Array.from(this.localCache.values());
    }
    return await this.sendToMaster('getAll', {});
  }

  async getById(id: string): Promise<User | undefined> {
    if (!cluster.isWorker) {
      return this.localCache.get(id);
    }
    return await this.sendToMaster('getById', { id });
  }

  async create(user: User): Promise<User> {
    if (!cluster.isWorker) {
      this.localCache.set(user.id, user);
      return user;
    }
    return await this.sendToMaster('create', { user });
  }

  async update(id: string, user: User): Promise<User | undefined> {
    if (!cluster.isWorker) {
      if (!this.localCache.has(id)) {
        return undefined;
      }
      this.localCache.set(id, user);
      return user;
    }
    return await this.sendToMaster('update', { id, user });
  }

  async delete(id: string): Promise<boolean> {
    if (!cluster.isWorker) {
      return this.localCache.delete(id);
    }
    return await this.sendToMaster('delete', { id });
  }

  async exists(id: string): Promise<boolean> {
    if (!cluster.isWorker) {
      return this.localCache.has(id);
    }
    return await this.sendToMaster('exists', { id });
  }
}

export const clusterDb = new ClusterDatabase();

