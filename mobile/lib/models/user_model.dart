class UserModel {
  final String id;
  final String phoneNumber;
  final String countryCode;
  final String? username;
  final String? displayName;
  final String? email;
  final String? avatar;
  final String? bio;
  final String status;
  final String language;
  final bool isVerified;
  final DateTime lastSeen;
  final DateTime createdAt;

  UserModel({
    required this.id,
    required this.phoneNumber,
    required this.countryCode,
    this.username,
    this.displayName,
    this.email,
    this.avatar,
    this.bio,
    required this.status,
    required this.language,
    required this.isVerified,
    required this.lastSeen,
    required this.createdAt,
  });

  factory UserModel.fromJson(Map<String, dynamic> json) {
    return UserModel(
      id: json['id'] ?? '',
      phoneNumber: json['phone_number'] ?? '',
      countryCode: json['country_code'] ?? '',
      username: json['username'],
      displayName: json['display_name'],
      email: json['email'],
      avatar: json['avatar'],
      bio: json['bio'],
      status: json['status'] ?? 'offline',
      language: json['language'] ?? 'en',
      isVerified: json['is_verified'] ?? false,
      lastSeen: DateTime.parse(json['last_seen'] ?? DateTime.now().toIso8601String()),
      createdAt: DateTime.parse(json['created_at'] ?? DateTime.now().toIso8601String()),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'phone_number': phoneNumber,
      'country_code': countryCode,
      'username': username,
      'display_name': displayName,
      'email': email,
      'avatar': avatar,
      'bio': bio,
      'status': status,
      'language': language,
      'is_verified': isVerified,
      'last_seen': lastSeen.toIso8601String(),
      'created_at': createdAt.toIso8601String(),
    };
  }
}
