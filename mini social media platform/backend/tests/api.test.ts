import request from 'supertest';
import app from '../src/app';
import { User } from '../src/models/User';
import { Profile } from '../src/models/Profile';

describe('Authentication API Endpoints', () => {
  let userSaveSpy: jest.SpyInstance;
  let profileSaveSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();

    // Spy on save methods to bypass MongoDB database queries
    userSaveSpy = jest.spyOn(User.prototype, 'save').mockImplementation(function (this: any) {
      this._id = 'mocked_user_id';
      this.role = 'user';
      this.isVerified = false;
      return Promise.resolve(this);
    });

    profileSaveSpy = jest.spyOn(Profile.prototype, 'save').mockImplementation(function (this: any) {
      return Promise.resolve(this);
    });
  });

  afterEach(() => {
    userSaveSpy.mockRestore();
    profileSaveSpy.mockRestore();
  });

  describe('POST /api/auth/register', () => {
    it('should validate registration fields and return 400 if fields are missing', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({ username: '', email: '', password: '' });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('message');
    });

    it('should succeed and return user info when valid credentials are supplied', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({ username: 'testuser', email: 'test@example.com', password: 'password123' });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body.user).toHaveProperty('username', 'testuser');
    });
  });

  describe('POST /api/auth/login', () => {
    it('should reject requests with missing email or password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: '' });

      expect(response.status).toBe(400);
    });
  });
});
