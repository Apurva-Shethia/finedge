// ============================================================
// User API Tests
// Tests for user registration and login endpoints
// ============================================================

process.env.JWT_SECRET = 'test_secret_key';
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://localhost:27017/finedge_test';

const request = require('supertest');
const mongoose = require('mongoose');

jest.mock('../models/userModel');
const User = require('../models/userModel');

const app = require('../app');

describe('User Endpoints', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  // ─── POST /users (Register) ────────────────────────────────
  describe('POST /users', () => {
    it('should register a new user and return a token', async () => {
      const mockUser = {
        _id: new mongoose.Types.ObjectId(),
        name: 'Alice',
        email: 'alice@test.com',
        toJSON: () => ({ _id: 'some-id', name: 'Alice', email: 'alice@test.com' }),
        generateAuthToken: () => 'mock_token_123',
      };

      User.findOne.mockResolvedValue(null); // No existing user
      User.create.mockResolvedValue(mockUser);

      const res = await request(app).post('/users').send({
        name: 'Alice',
        email: 'alice@test.com',
        password: 'password123',
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('token');
      expect(res.body.data.user.email).toBe('alice@test.com');
    });

    it('should return 400 if required fields are missing', async () => {
      const res = await request(app).post('/users').send({ email: 'alice@test.com' });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toMatch(/Name is required/i);
    });

    it('should return 400 if email is invalid', async () => {
      const res = await request(app).post('/users').send({
        name: 'Alice',
        email: 'invalid-email',
        password: 'password123',
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should return 400 if password too short', async () => {
      const res = await request(app).post('/users').send({
        name: 'Alice',
        email: 'alice@test.com',
        password: '123',
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should return 409 if user already exists', async () => {
      User.findOne.mockResolvedValue({ email: 'alice@test.com' }); // User exists

      const res = await request(app).post('/users').send({
        name: 'Alice',
        email: 'alice@test.com',
        password: 'password123',
      });

      expect(res.statusCode).toBe(409);
      expect(res.body.success).toBe(false);
    });
  });

  // ─── POST /users/login ────────────────────────────────────
  describe('POST /users/login', () => {
    it('should login with valid credentials and return a token', async () => {
      const mockUser = {
        _id: new mongoose.Types.ObjectId(),
        email: 'alice@test.com',
        toJSON: () => ({ _id: 'some-id', email: 'alice@test.com' }),
        comparePassword: jest.fn().mockResolvedValue(true),
        generateAuthToken: jest.fn().mockReturnValue('mock_token_login'),
      };

      User.findOne.mockReturnValue({
        select: jest.fn().mockResolvedValue(mockUser),
      });

      const res = await request(app).post('/users/login').send({
        email: 'alice@test.com',
        password: 'password123',
      });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.token).toBe('mock_token_login');
    });

    it('should return 401 if user does not exist', async () => {
      User.findOne.mockReturnValue({
        select: jest.fn().mockResolvedValue(null),
      });

      const res = await request(app).post('/users/login').send({
        email: 'nobody@test.com',
        password: 'password123',
      });

      expect(res.statusCode).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('should return 401 if password is wrong', async () => {
      const mockUser = {
        comparePassword: jest.fn().mockResolvedValue(false),
        generateAuthToken: jest.fn(),
      };

      User.findOne.mockReturnValue({
        select: jest.fn().mockResolvedValue(mockUser),
      });

      const res = await request(app).post('/users/login').send({
        email: 'alice@test.com',
        password: 'wrongpass',
      });

      expect(res.statusCode).toBe(401);
    });

    it('should return 400 if login fields are missing', async () => {
      const res = await request(app).post('/users/login').send({ email: 'alice@test.com' });

      expect(res.statusCode).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  // ─── GET /health ──────────────────────────────────────────
  describe('GET /health', () => {
    it('should return server health status', async () => {
      const res = await request(app).get('/health');

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.status).toBe('ok');
      expect(res.body).toHaveProperty('timestamp');
    });
  });
});
