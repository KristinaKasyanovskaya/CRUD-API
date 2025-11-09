import request from 'supertest';
import { createApp } from '../app';
import { db } from '../database/db';

describe('API Tests', () => {
  const app = createApp();

  beforeEach(async () => {
    // Clear database before each test
    const users = await db.getAll();
    for (const user of users) {
      await db.delete(user.id);
    }
  });

  describe('Scenario 1: Complete CRUD workflow', () => {
    let createdUserId: string;

    it('should return an empty array when getting all users', async () => {
      const response = await request(app).get('/api/users');

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it('should create a new user', async () => {
      const newUser = {
        username: 'John Doe',
        age: 30,
        hobbies: ['reading', 'gaming'],
      };

      const response = await request(app).post('/api/users').send(newUser);

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id');
      expect(response.body.username).toBe(newUser.username);
      expect(response.body.age).toBe(newUser.age);
      expect(response.body.hobbies).toEqual(newUser.hobbies);

      createdUserId = response.body.id;
    });

    it('should get the created user by id', async () => {
      // First create a user
      const newUser = {
        username: 'Jane Smith',
        age: 25,
        hobbies: ['cooking'],
      };
      const createResponse = await request(app).post('/api/users').send(newUser);
      createdUserId = createResponse.body.id;

      // Then get it
      const response = await request(app).get(`/api/users/${createdUserId}`);

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(createdUserId);
      expect(response.body.username).toBe(newUser.username);
    });

    it('should update the created user', async () => {
      // First create a user
      const newUser = {
        username: 'Mike Johnson',
        age: 35,
        hobbies: ['sports'],
      };
      const createResponse = await request(app).post('/api/users').send(newUser);
      createdUserId = createResponse.body.id;

      // Then update it
      const updatedData = {
        username: 'Mike Johnson Updated',
        age: 36,
        hobbies: ['sports', 'music'],
      };
      const response = await request(app).put(`/api/users/${createdUserId}`).send(updatedData);

      expect(response.status).toBe(200);
      expect(response.body.id).toBe(createdUserId);
      expect(response.body.username).toBe(updatedData.username);
      expect(response.body.age).toBe(updatedData.age);
      expect(response.body.hobbies).toEqual(updatedData.hobbies);
    });

    it('should delete the created user', async () => {
      // First create a user
      const newUser = {
        username: 'Sarah Wilson',
        age: 28,
        hobbies: ['painting'],
      };
      const createResponse = await request(app).post('/api/users').send(newUser);
      createdUserId = createResponse.body.id;

      // Then delete it
      const response = await request(app).delete(`/api/users/${createdUserId}`);

      expect(response.status).toBe(204);
    });

    it('should return 404 when trying to get a deleted user', async () => {
      // First create and delete a user
      const newUser = {
        username: 'Tom Brown',
        age: 40,
        hobbies: [],
      };
      const createResponse = await request(app).post('/api/users').send(newUser);
      createdUserId = createResponse.body.id;

      await request(app).delete(`/api/users/${createdUserId}`);

      // Try to get the deleted user
      const response = await request(app).get(`/api/users/${createdUserId}`);

      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('message');
    });
  });

  describe('Scenario 2: Validation tests', () => {
    it('should return 400 when creating user without required fields', async () => {
      const invalidUser = {
        username: 'Invalid User',
      };

      const response = await request(app).post('/api/users').send(invalidUser);

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('message');
    });

    it('should return 400 when userId is not a valid UUID', async () => {
      const invalidId = 'invalid-uuid-123';

      const response = await request(app).get(`/api/users/${invalidId}`);

      expect(response.status).toBe(400);
      expect(response.body.message).toContain('Invalid userId');
    });

    it('should return 400 when trying to update with invalid UUID', async () => {
      const invalidId = 'not-a-uuid';
      const updateData = {
        username: 'Updated Name',
      };

      const response = await request(app).put(`/api/users/${invalidId}`).send(updateData);

      expect(response.status).toBe(400);
      expect(response.body.message).toContain('Invalid userId');
    });

    it('should return 400 when trying to delete with invalid UUID', async () => {
      const invalidId = '12345';

      const response = await request(app).delete(`/api/users/${invalidId}`);

      expect(response.status).toBe(400);
      expect(response.body.message).toContain('Invalid userId');
    });
  });

  describe('Scenario 3: Not found and error handling', () => {
    it('should return 404 when trying to get non-existent user', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';

      const response = await request(app).get(`/api/users/${nonExistentId}`);

      expect(response.status).toBe(404);
      expect(response.body.message).toBe('User not found');
    });

    it('should return 404 when trying to update non-existent user', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';
      const updateData = {
        username: 'Updated Name',
      };

      const response = await request(app).put(`/api/users/${nonExistentId}`).send(updateData);

      expect(response.status).toBe(404);
      expect(response.body.message).toBe('User not found');
    });

    it('should return 404 when trying to delete non-existent user', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';

      const response = await request(app).delete(`/api/users/${nonExistentId}`);

      expect(response.status).toBe(404);
      expect(response.body.message).toBe('User not found');
    });

    it('should return 404 for non-existing endpoint', async () => {
      const response = await request(app).get('/some-non-existing/route');

      expect(response.status).toBe(404);
      expect(response.body.message).toBe('Route not found');
    });
  });

  describe('Scenario 4: Multiple users management', () => {
    it('should create and retrieve multiple users', async () => {
      const users = [
        { username: 'User1', age: 20, hobbies: ['hobby1'] },
        { username: 'User2', age: 25, hobbies: ['hobby2'] },
        { username: 'User3', age: 30, hobbies: ['hobby3'] },
      ];

      // Create multiple users
      for (const user of users) {
        const response = await request(app).post('/api/users').send(user);
        expect(response.status).toBe(201);
      }

      // Get all users
      const response = await request(app).get('/api/users');

      expect(response.status).toBe(200);
      expect(response.body).toHaveLength(3);
    });

    it('should handle partial updates', async () => {
      // Create a user
      const newUser = {
        username: 'Partial Update User',
        age: 40,
        hobbies: ['reading'],
      };
      const createResponse = await request(app).post('/api/users').send(newUser);
      const userId = createResponse.body.id;

      // Update only age
      const partialUpdate = { age: 41 };
      const updateResponse = await request(app).put(`/api/users/${userId}`).send(partialUpdate);

      expect(updateResponse.status).toBe(200);
      expect(updateResponse.body.username).toBe(newUser.username);
      expect(updateResponse.body.age).toBe(41);
      expect(updateResponse.body.hobbies).toEqual(newUser.hobbies);
    });

    it('should handle empty hobbies array', async () => {
      const newUser = {
        username: 'No Hobbies User',
        age: 22,
        hobbies: [],
      };

      const response = await request(app).post('/api/users').send(newUser);

      expect(response.status).toBe(201);
      expect(response.body.hobbies).toEqual([]);
    });
  });
});

