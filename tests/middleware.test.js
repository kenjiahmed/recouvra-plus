const Joi = require('joi');
const validate = require('../middleware/validate');
const authorize = require('../middleware/authorize');

describe('validate middleware', () => {
  const schema = Joi.object({
    name: Joi.string().required(),
    age: Joi.number().min(0).required()
  });

  const mockNext = jest.fn();

  beforeEach(() => {
    mockNext.mockClear();
  });

  it('should call next() when body is valid', () => {
    const req = { body: { name: 'Alice', age: 30 } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    validate(schema)(req, res, mockNext);
    expect(mockNext).toHaveBeenCalledTimes(1);
  });

  it('should return 400 when required field is missing', () => {
    const req = { body: { name: 'Alice' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    validate(schema)(req, res, mockNext);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('should return 400 when field type is wrong', () => {
    const req = { body: { name: 'Alice', age: 'not-a-number' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    validate(schema)(req, res, mockNext);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('should strip unknown fields from req.body', () => {
    const req = { body: { name: 'Alice', age: 25, unknownField: 'should be removed' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    validate(schema)(req, res, mockNext);
    expect(req.body.unknownField).toBeUndefined();
    expect(mockNext).toHaveBeenCalled();
  });

  it('should return all errors at once (abortEarly: false)', () => {
    const req = { body: {} };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    validate(schema)(req, res, mockNext);
    const jsonArg = res.json.mock.calls[0][0];
    expect(jsonArg.errors.length).toBeGreaterThan(1);
  });
});

// ============================
// authorize middleware Tests
// ============================
describe('authorize middleware', () => {
  const mockNext = jest.fn();

  beforeEach(() => {
    mockNext.mockClear();
  });

  it('should call next() when user has the required role', () => {
    const req = { user: { role: 'admin' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    authorize('admin', 'manager')(req, res, mockNext);
    expect(mockNext).toHaveBeenCalledTimes(1);
  });

  it('should return 403 when user does not have required role', () => {
    const req = { user: { role: 'agent' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    authorize('admin', 'manager')(req, res, mockNext);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('should return 401 when req.user is not set', () => {
    const req = {};
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    authorize('admin')(req, res, mockNext);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(mockNext).not.toHaveBeenCalled();
  });

  it('should allow manager when both admin and manager are accepted', () => {
    const req = { user: { role: 'manager' } };
    const res = { status: jest.fn().mockReturnThis(), json: jest.fn() };

    authorize('admin', 'manager')(req, res, mockNext);
    expect(mockNext).toHaveBeenCalled();
  });
});
