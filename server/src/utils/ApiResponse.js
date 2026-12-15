/**
 * Uniform success envelope: { success: true, message, data }
 */
class ApiResponse {
  constructor(statusCode, data, message = 'Success') {
    this.statusCode = statusCode;
    this.success = true;
    this.message = message;
    this.data = data;
  }

  /** res helper — ApiResponse.send(res, 200, payload, 'Fetched') */
  static send(res, statusCode, data, message = 'Success') {
    return res.status(statusCode).json(new ApiResponse(statusCode, data, message));
  }

  static ok(res, data, message = 'Success') {
    return ApiResponse.send(res, 200, data, message);
  }

  static created(res, data, message = 'Created') {
    return ApiResponse.send(res, 201, data, message);
  }
}

export default ApiResponse;
