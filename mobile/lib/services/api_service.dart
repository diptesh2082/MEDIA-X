import 'package:dio/dio.dart';
import '../models/user_model.dart';

class ApiService {
  static const String baseUrl = 'http://localhost:8080/api/v1';
  late Dio _dio;

  ApiService() {
    _dio = Dio(BaseOptions(
      baseUrl: baseUrl,
      connectTimeout: const Duration(seconds: 5),
      receiveTimeout: const Duration(seconds: 3),
    ));
  }

  void setAuthToken(String token) {
    _dio.options.headers['Authorization'] = 'Bearer $token';
  }

  void clearAuthToken() {
    _dio.options.headers.remove('Authorization');
  }

  Future<Map<String, dynamic>> sendOTP(String phoneNumber, String countryCode) async {
    try {
      final response = await _dio.post('/auth/send-otp', data: {
        'phone_number': phoneNumber,
        'country_code': countryCode,
      });
      return response.data;
    } catch (e) {
      throw Exception('Failed to send OTP: $e');
    }
  }

  Future<Map<String, dynamic>> verifyOTP(
    String phoneNumber,
    String countryCode,
    String otp,
    String verificationId,
  ) async {
    try {
      final response = await _dio.post('/auth/verify-otp', data: {
        'phone_number': phoneNumber,
        'country_code': countryCode,
        'otp': otp,
        'verification_id': verificationId,
      });
      return response.data;
    } catch (e) {
      throw Exception('Failed to verify OTP: $e');
    }
  }

  Future<UserModel?> getCurrentUser() async {
    try {
      final response = await _dio.get('/users/profile');
      return UserModel.fromJson(response.data['user']);
    } catch (e) {
      return null;
    }
  }

  Future<UserModel?> updateProfile(Map<String, dynamic> userData) async {
    try {
      final response = await _dio.put('/users/profile', data: userData);
      return UserModel.fromJson(response.data['user']);
    } catch (e) {
      return null;
    }
  }

  Future<void> logout() async {
    try {
      await _dio.post('/auth/logout');
    } catch (e) {
      // Handle logout error
    }
  }
}
