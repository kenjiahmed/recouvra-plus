const ApiResponse = require('../utils/apiResponse');
const AppError = require('../utils/appError');

// ============================
// ApiResponse Tests
// ============================
describe('ApiResponse', () => {
  describe('success()', () => {
    it('should return a success response with data and message', () => {
      const result = ApiResponse.success({ id: 1 }, 'Opération réussie', 200);
      expect(result.success).toBe(true);
      expect(result.message).toBe('Opération réussie');
      expect(result.data).toEqual({ id: 1 });
      expect(result.statusCode).toBe(200);
    });

    it('should use default values when called with no arguments', () => {
      const result = ApiResponse.success();
      expect(result.success).toBe(true);
      expect(result.message).toBe('Succès');
      expect(result.data).toBeNull();
      expect(result.statusCode).toBe(200);
    });

    it('should return 201 status code when specified', () => {
      const result = ApiResponse.success({ user: {} }, 'Créé', 201);
      expect(result.statusCode).toBe(201);
    });
  });

  describe('error()', () => {
    it('should return an error response with message and status code', () => {
      const result = ApiResponse.error('Ressource non trouvée', 404);
      expect(result.success).toBe(false);
      expect(result.message).toBe('Ressource non trouvée');
      expect(result.statusCode).toBe(404);
    });

    it('should include errors array when provided', () => {
      const errors = ['Le nom est requis', 'L\'email est invalide'];
      const result = ApiResponse.error('Erreur de validation', 400, errors);
      expect(result.errors).toEqual(errors);
    });

    it('should not include errors key when errors is null', () => {
      const result = ApiResponse.error('Erreur', 500);
      expect(result.errors).toBeUndefined();
    });

    it('should use default values when called with no arguments', () => {
      const result = ApiResponse.error();
      expect(result.success).toBe(false);
      expect(result.statusCode).toBe(500);
    });
  });
});

// ============================
// AppError Tests
// ============================
describe('AppError', () => {
  it('should create an error with a message and status code', () => {
    const error = new AppError('Non autorisé', 401);
    expect(error.message).toBe('Non autorisé');
    expect(error.statusCode).toBe(401);
  });

  it('should have isOperational set to true', () => {
    const error = new AppError('Erreur métier', 400);
    expect(error.isOperational).toBe(true);
  });

  it('should be an instance of Error', () => {
    const error = new AppError('Erreur', 500);
    expect(error).toBeInstanceOf(Error);
  });

  it('should capture a stack trace', () => {
    const error = new AppError('Erreur', 500);
    expect(error.stack).toBeDefined();
  });
});
