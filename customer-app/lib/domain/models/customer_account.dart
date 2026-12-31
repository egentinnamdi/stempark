class CustomerAccount {
  const CustomerAccount({
    required this.accountNumber,
    required this.fullName,
    required this.phoneDisplay,
    required this.phoneMasked,
    required this.whatsappMasked,
    required this.memberSince,
    this.email,
    this.receiptsOnWhatsApp = true,
    this.ordersCount = 12,
    this.pitchBookingsCount = 3,
  });

  final String accountNumber;
  final String fullName;
  final String phoneDisplay;
  final String phoneMasked;
  final String whatsappMasked;
  final String memberSince;
  final String? email;
  final bool receiptsOnWhatsApp;
  final int ordersCount;
  final int pitchBookingsCount;

  String get firstName {
    final parts = fullName.trim().split(RegExp(r'\s+'));
    return parts.isNotEmpty && parts.first.isNotEmpty ? parts.first : 'Guest';
  }

  String get initials {
    final parts = fullName.trim().split(RegExp(r'\s+')).where((p) => p.isNotEmpty).toList();
    if (parts.isEmpty) return 'SP';
    if (parts.length == 1) return parts.first.substring(0, parts.first.length >= 2 ? 2 : 1).toUpperCase();
    return '${parts.first[0]}${parts.last[0]}'.toUpperCase();
  }

  CustomerAccount copyWith({
    String? accountNumber,
    String? fullName,
    String? phoneDisplay,
    String? phoneMasked,
    String? whatsappMasked,
    String? memberSince,
    String? email,
    bool? receiptsOnWhatsApp,
    int? ordersCount,
    int? pitchBookingsCount,
  }) {
    return CustomerAccount(
      accountNumber: accountNumber ?? this.accountNumber,
      fullName: fullName ?? this.fullName,
      phoneDisplay: phoneDisplay ?? this.phoneDisplay,
      phoneMasked: phoneMasked ?? this.phoneMasked,
      whatsappMasked: whatsappMasked ?? this.whatsappMasked,
      memberSince: memberSince ?? this.memberSince,
      email: email ?? this.email,
      receiptsOnWhatsApp: receiptsOnWhatsApp ?? this.receiptsOnWhatsApp,
      ordersCount: ordersCount ?? this.ordersCount,
      pitchBookingsCount: pitchBookingsCount ?? this.pitchBookingsCount,
    );
  }
}
