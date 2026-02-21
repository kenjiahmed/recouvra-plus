
jest.mock('../models/User');
jest.mock('jsonwebtoken');

const authController = require('../controllers/auth.controller');
const User = require('../models/User');
const jwt = require('jsonwebtoken');


const mockReqRes = (body = {}) => {
  const req = { body };
  const res = {
    status: jest.fn().mockReturnThis(),
    json: jest.fn()
  };
  const next = jest.fn();
  return { req, res, next };
};

describe('authController.register', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should create a user and return 201 with token', async () => {
    const fakeUser = {
      _id: 'user123',
      firstName: 'Jean',
      lastName: 'Dupont',
      email: 'jean@test.com',
      role: 'agent'
    };

    User.findOne.mockResolvedValue(null); 
    User.create.mockResolvedValue(fakeUser);
    jwt.sign.mockReturnValue('fake-token');

    const { req, res, next } = mockReqRes({
      firstName: 'Jean',
      lastName: 'Dupont',
      email: 'jean@test.com',
      password: 'Password123!'
    });

    await authController.register(req, res, next);

    expect(User.findOne).toHaveBeenCalledWith({ email: 'jean@test.com' });
    expect(User.create).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: true })
    );
  });

  it('should call next() with 400 error when email already exists', async () => {
    User.findOne.mockResolvedValue({ email: 'jean@test.com' });

    const { req, res, next } = mockReqRes({
      email: 'jean@test.com',
      password: 'Password123!'
    });

    await authController.register(req, res, next);

    expect(next).toHaveBeenCalled();
    const error = next.mock.calls[0][0];
    expect(error.statusCode).toBe(400);
  });
});


describe('authController.login', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return token on valid credentials', async () => {
    const fakeUser = {
      _id: 'user123',
      email: 'jean@test.com',
      isActive: true,
      comparePassword: jest.fn().mockResolvedValue(true),
      save: jest.fn().mockResolvedValue(true),
      password: 'hashed'
    };

    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(fakeUser)
    });
    jwt.sign.mockReturnValue('fake-token');

    const { req, res, next } = mockReqRes({
      email: 'jean@test.com',
      password: 'Password123!'
    });

    await authController.login(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: true })
    );
  });

  it('should call next() with 401 when user not found', async () => {
    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(null)
    });

    const { req, res, next } = mockReqRes({
      email: 'inconnu@test.com',
      password: 'Password123!'
    });

    await authController.login(req, res, next);

    expect(next).toHaveBeenCalled();
    const error = next.mock.calls[0][0];
    expect(error.statusCode).toBe(401);
  });

  it('should call next() with 401 when password is incorrect', async () => {
    const fakeUser = {
      isActive: true,
      comparePassword: jest.fn().mockResolvedValue(false)
    };

    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(fakeUser)
    });

    const { req, res, next } = mockReqRes({
      email: 'jean@test.com',
      password: 'WrongPassword!'
    });

    await authController.login(req, res, next);

    expect(next).toHaveBeenCalled();
    const error = next.mock.calls[0][0];
    expect(error.statusCode).toBe(401);
  });

  it('should call next() with 403 when account is inactive', async () => {
    const fakeUser = {
      isActive: false,
      comparePassword: jest.fn()
    };

    User.findOne.mockReturnValue({
      select: jest.fn().mockResolvedValue(fakeUser)
    });

    const { req, res, next } = mockReqRes({
      email: 'jean@test.com',
      password: 'Password123!'
    });

    await authController.login(req, res, next);

    expect(next).toHaveBeenCalled();
    const error = next.mock.calls[0][0];
    expect(error.statusCode).toBe(403);
  });
});
