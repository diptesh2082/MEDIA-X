import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';
import '../services/api_service.dart';
import '../models/user_model.dart';

class AuthProvider extends ChangeNotifier {
  bool _isAuthenticated = false;
  bool _isLoading = false;
  String _phoneNumber = '';
  String _countryCode = '+91';
  String _verificationId = '';
  UserModel? _currentUser;
  String? _token;

  // Getters
  bool get isAuthenticated => _isAuthenticated;
  bool get isLoading => _isLoading;
  String get phoneNumber => _phoneNumber;
  String get countryCode => _countryCode;
  String get verificationId => _verificationId;
  UserModel? get currentUser => _currentUser;
  String? get token => _token;

  final ApiService _apiService = ApiService();

  /// Check if user is already authenticated
  Future<void> checkAuthStatus() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final token = prefs.getString('auth_token');
      
      if (token != null && token.isNotEmpty) {
        _token = token;
        _apiService.setAuthToken(token);
        
        // Verify token with server
        final user = await _apiService.getCurrentUser();
        if (user != null) {
          _currentUser = user;
          _isAuthenticated = true;
        } else {
          await _clearAuthData();
        }
      }
    } catch (e) {
      debugPrint('Error checking auth status: $e');
      await _clearAuthData();
    }
    notifyListeners();
  }

  /// Send OTP to phone number
  Future<bool> sendOTP(String phoneNumber, String countryCode) async {
    try {
      _isLoading = true;
      notifyListeners();

      final response = await _apiService.sendOTP(phoneNumber, countryCode);
      
      if (response['success'] == true) {
        _phoneNumber = phoneNumber;
        _countryCode = countryCode;
        _verificationId = response['verification_id'] ?? '';
        return true;
      }
      return false;
    } catch (e) {
      debugPrint('Error sending OTP: $e');
      return false;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Verify OTP and complete authentication
  Future<bool> verifyOTP(String otp) async {
    try {
      _isLoading = true;
      notifyListeners();

      final response = await _apiService.verifyOTP(
        _phoneNumber,
        _countryCode,
        otp,
        _verificationId,
      );

      if (response['success'] == true) {
        _token = response['token'];
        _currentUser = UserModel.fromJson(response['user']);
        
        // Save token to local storage
        final prefs = await SharedPreferences.getInstance();
        await prefs.setString('auth_token', _token!);
        
        _apiService.setAuthToken(_token!);
        _isAuthenticated = true;
        return true;
      }
      return false;
    } catch (e) {
      debugPrint('Error verifying OTP: $e');
      return false;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Resend OTP
  Future<bool> resendOTP() async {
    return await sendOTP(_phoneNumber, _countryCode);
  }

  /// Logout user
  Future<void> logout() async {
    try {
      // Call logout API if needed
      await _apiService.logout();
    } catch (e) {
      debugPrint('Error during logout: $e');
    }
    
    await _clearAuthData();
    notifyListeners();
  }

  /// Update user profile
  Future<bool> updateProfile(Map<String, dynamic> userData) async {
    try {
      _isLoading = true;
      notifyListeners();

      final updatedUser = await _apiService.updateProfile(userData);
      if (updatedUser != null) {
        _currentUser = updatedUser;
        return true;
      }
      return false;
    } catch (e) {
      debugPrint('Error updating profile: $e');
      return false;
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  /// Clear authentication data
  Future<void> _clearAuthData() async {
    _isAuthenticated = false;
    _currentUser = null;
    _token = null;
    _phoneNumber = '';
    _verificationId = '';
    
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove('auth_token');
    
    _apiService.clearAuthToken();
  }

  /// Set phone number for registration
  void setPhoneNumber(String phoneNumber, String countryCode) {
    _phoneNumber = phoneNumber;
    _countryCode = countryCode;
    notifyListeners();
  }
}
