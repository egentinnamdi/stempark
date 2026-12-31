import 'package:flutter/foundation.dart';
import '../../domain/models/cart_item.dart';
import '../../domain/models/customer_account.dart';
import '../../domain/models/menu_item.dart';
import '../../domain/models/order.dart';
import '../../domain/models/table_info.dart';
import 'mock_stempark_repository.dart';

class AppStateController extends ChangeNotifier {
  AppStateController({required StemParkRepository repository})
      : _repository = repository,
        _menuItems = repository.getMenuItems(),
        _orderHistory = List<CustomerOrder>.from(repository.getInitialOrderHistory()) {
    // Pre-populate a sample cart matching the Figma preview so users can jump straight in,
    // or clear/modify items freely.
    _seedInitialCart();
  }

  final StemParkRepository _repository;

  // Table state
  TableInfo _currentTable = const TableInfo(number: '07', code: '4F2K');
  TableInfo get currentTable => _currentTable;

  // Auth state
  CustomerAccount? _account;
  CustomerAccount? get account => _account;
  bool get isLoggedIn => _account != null;

  String _pendingPhone = '+234 803 000 4417';
  String get pendingPhone => _pendingPhone;
  String get pendingPhoneMasked {
    final digits = _pendingPhone.replaceAll(RegExp(r'\D'), '');
    final last4 = digits.length >= 4 ? digits.substring(digits.length - 4) : '4417';
    return '+234 803 ••• $last4';
  }

  // Menu & filters
  final List<MenuItem> _menuItems;
  List<MenuItem> get allMenuItems => List.unmodifiable(_menuItems);

  MenuCategory _selectedCategory = MenuCategory.all;
  MenuCategory get selectedCategory => _selectedCategory;

  String _searchQuery = '';
  String get searchQuery => _searchQuery;

  List<MenuItem> get filteredMenuItems {
    return _menuItems.where((item) {
      final matchesCategory =
          _selectedCategory == MenuCategory.all || item.category == _selectedCategory;
      final q = _searchQuery.trim().toLowerCase();
      final matchesQuery = q.isEmpty ||
          item.name.toLowerCase().contains(q) ||
          item.shortDescription.toLowerCase().contains(q);
      return matchesCategory && matchesQuery;
    }).toList();
  }

  // Cart state
  final List<CartItem> _cart = [];
  List<CartItem> get cartItems => List.unmodifiable(_cart);
  List<CartItem> get activeCartItems =>
      _cart.where((item) => !item.removedBecauseSoldOut).toList();

  String _orderNote = '';
  String get orderNote => _orderNote;

  String? _soldOutRemovedItemName;
  String? get soldOutRemovedItemName => _soldOutRemovedItemName;

  int get totalCartItemCount =>
      activeCartItems.fold<int>(0, (sum, item) => sum + item.quantity);

  int get cartSubtotal =>
      activeCartItems.fold<int>(0, (sum, item) => sum + item.lineTotal);

  int get serviceCharge => (cartSubtotal * 0.05).round();

  int get cartTotal => cartSubtotal + serviceCharge;

  int quantityForMenuItem(String menuItemId) {
    return activeCartItems
        .where((c) => c.menuItem.id == menuItemId)
        .fold<int>(0, (sum, c) => sum + c.quantity);
  }

  // Payment & active order
  PaymentMethod _selectedPaymentMethod = PaymentMethod.card;
  PaymentMethod get selectedPaymentMethod => _selectedPaymentMethod;

  final List<CustomerOrder> _orderHistory;
  List<CustomerOrder> get orderHistory => List.unmodifiable(_orderHistory);

  CustomerOrder? _activeOrder;
  CustomerOrder? get activeOrder => _activeOrder;

  CustomerOrder? get lastCompletedOrder =>
      _orderHistory.isNotEmpty ? _orderHistory.first : null;

  void _seedInitialCart() {
    final jollof = _menuItems.firstWhere((i) => i.id == 'jollof-chicken');
    final suya = _menuItems.firstWhere((i) => i.id == 'beef-suya');
    final water = _menuItems.firstWhere((i) => i.id == 'bottled-water');
    _cart
      ..clear()
      ..addAll([
        CartItem(id: 'seed-1', menuItem: jollof, quantity: 1),
        CartItem(id: 'seed-2', menuItem: suya, quantity: 1),
        CartItem(id: 'seed-3', menuItem: water, quantity: 1),
      ]);
  }

  // --- Table actions ---
  TableInfo? lookupTableCode(String code) => _repository.lookupTableByCode(code);

  void selectTable(TableInfo table) {
    _currentTable = table;
    notifyListeners();
  }

  // --- Auth actions ---
  void setPendingPhone(String raw) {
    final trimmed = raw.trim();
    if (trimmed.isNotEmpty) {
      _pendingPhone = trimmed.startsWith('+') ? trimmed : '+234 $trimmed';
    }
    notifyListeners();
  }

  void completeAccountCreation({
    required String fullName,
    String? email,
    required bool receiptsOnWhatsApp,
  }) {
    final name = fullName.trim().isEmpty ? 'Adaeze Nwosu' : fullName.trim();
    final digits = _pendingPhone.replaceAll(RegExp(r'\D'), '');
    final last4 = digits.length >= 4 ? digits.substring(digits.length - 4) : '4417';
    _account = CustomerAccount(
      accountNumber: 'SP-204817',
      fullName: name,
      phoneDisplay: _pendingPhone,
      phoneMasked: '+234 803 ••• $last4',
      whatsappMasked: 'WhatsApp ••• $last4',
      memberSince: 'Oct 2026',
      email: email?.trim().isEmpty == true ? null : email?.trim(),
      receiptsOnWhatsApp: receiptsOnWhatsApp,
      ordersCount: 12,
      pitchBookingsCount: 3,
    );
    notifyListeners();
  }

  void signInDemoReturningUser() {
    _account = _repository.getDefaultAccount();
    notifyListeners();
  }

  void toggleWhatsAppReceipts() {
    if (_account == null) return;
    _account = _account!.copyWith(receiptsOnWhatsApp: !_account!.receiptsOnWhatsApp);
    notifyListeners();
  }

  void logOut() {
    _account = null;
    notifyListeners();
  }

  // --- Menu & Cart actions ---
  void setCategory(MenuCategory category) {
    _selectedCategory = category;
    notifyListeners();
  }

  void setSearchQuery(String query) {
    _searchQuery = query;
    notifyListeners();
  }

  void setOrderNote(String note) {
    _orderNote = note;
    notifyListeners();
  }

  void quickAddMenuItem(MenuItem item) {
    if (item.isSoldOut) return;
    _soldOutRemovedItemName = null;
    final idx = _cart.indexWhere(
      (c) =>
          c.menuItem.id == item.id &&
          !c.removedBecauseSoldOut &&
          !c.includeExtra &&
          c.note.isEmpty,
    );
    if (idx != -1) {
      _cart[idx] = _cart[idx].copyWith(quantity: _cart[idx].quantity + 1);
    } else {
      _cart.add(CartItem(
        id: '${item.id}-${DateTime.now().microsecondsSinceEpoch}',
        menuItem: item,
        quantity: 1,
      ));
    }
    notifyListeners();
  }

  void addConfiguredCartItem({
    required MenuItem item,
    required int quantity,
    required SpiceLevel spiceLevel,
    required bool includeExtra,
    required String note,
  }) {
    if (item.isSoldOut || quantity <= 0) return;
    _soldOutRemovedItemName = null;
    _cart.add(CartItem(
      id: '${item.id}-${DateTime.now().microsecondsSinceEpoch}',
      menuItem: item,
      quantity: quantity,
      spiceLevel: spiceLevel,
      includeExtra: includeExtra,
      note: note.trim(),
    ));
    notifyListeners();
  }

  void updateCartItemQuantity(String cartItemId, int delta) {
    final idx = _cart.indexWhere((c) => c.id == cartItemId);
    if (idx == -1) return;
    final nextQty = _cart[idx].quantity + delta;
    if (nextQty <= 0) {
      _cart.removeAt(idx);
    } else {
      _cart[idx] = _cart[idx].copyWith(quantity: nextQty);
    }
    notifyListeners();
  }

  void simulateSoldOutInCart() {
    final jollof = _menuItems.firstWhere((i) => i.id == 'jollof-chicken');
    final croaker = _menuItems.firstWhere((i) => i.id == 'grilled-croaker');
    _cart
      ..clear()
      ..addAll([
        CartItem(id: 'so-1', menuItem: jollof, quantity: 1),
        CartItem(
          id: 'so-2',
          menuItem: croaker,
          quantity: 1,
          removedBecauseSoldOut: true,
        ),
      ]);
    _soldOutRemovedItemName = croaker.name;
    notifyListeners();
  }

  void clearSoldOutNotice() {
    _cart.removeWhere((c) => c.removedBecauseSoldOut);
    _soldOutRemovedItemName = null;
    notifyListeners();
  }

  void reorderLastOrder() {
    _soldOutRemovedItemName = null;
    _seedInitialCart();
    notifyListeners();
  }

  // --- Payment & Order lifecycle ---
  void setPaymentMethod(PaymentMethod method) {
    _selectedPaymentMethod = method;
    notifyListeners();
  }

  CustomerOrder confirmPayment() {
    final acc = _account ?? _repository.getDefaultAccount();
    final items = activeCartItems
        .map(
          (c) => OrderLineItem(
            name: c.menuItem.name,
            quantity: c.quantity,
            lineTotal: c.lineTotal,
          ),
        )
        .toList();

    final methodLabel = switch (_selectedPaymentMethod) {
      PaymentMethod.card => 'Card ••4021',
      PaymentMethod.bankTransfer => 'Bank transfer',
      PaymentMethod.ussd => 'USSD (*737#)',
    };
    final paidPrefix = switch (_selectedPaymentMethod) {
      PaymentMethod.card => 'Card',
      PaymentMethod.bankTransfer => 'Transfer',
      PaymentMethod.ussd => 'USSD',
    };

    final order = CustomerOrder(
      orderNumber: '4821',
      tableNumber: _currentTable.number,
      accountNumber: acc.accountNumber,
      items: items,
      subtotal: cartSubtotal,
      serviceCharge: serviceCharge,
      total: cartTotal,
      paymentMethodLabel: methodLabel,
      paidAtLabel: '$paidPrefix · 7:42 pm',
      kitchenStartedLabel: 'Kitchen started 7:43 pm',
      dateLabel: 'Today · Table ${_currentTable.number}',
      stage: OrderStage.preparing,
    );

    _activeOrder = order;
    _orderHistory.insert(0, order);
    _cart.clear();
    _soldOutRemovedItemName = null;
    notifyListeners();
    return order;
  }

  void advanceActiveOrderStage() {
    if (_activeOrder == null) return;
    final next = switch (_activeOrder!.stage) {
      OrderStage.paid => OrderStage.preparing,
      OrderStage.preparing => OrderStage.onItsWay,
      OrderStage.onItsWay => OrderStage.delivered,
      OrderStage.delivered => OrderStage.delivered,
    };
    _activeOrder = _activeOrder!.copyWith(stage: next);
    if (_orderHistory.isNotEmpty && _orderHistory.first.orderNumber == _activeOrder!.orderNumber) {
      _orderHistory[0] = _activeOrder!;
    }
    notifyListeners();
  }

  void confirmDelivery(bool allReceived) {
    if (_activeOrder == null) return;
    _activeOrder = _activeOrder!.copyWith(
      stage: OrderStage.delivered,
      deliveryConfirmed: allReceived,
    );
    if (_orderHistory.isNotEmpty && _orderHistory.first.orderNumber == _activeOrder!.orderNumber) {
      _orderHistory[0] = _activeOrder!;
    }
    notifyListeners();
  }

  void setOrderRating(int stars) {
    if (_activeOrder == null) return;
    _activeOrder = _activeOrder!.copyWith(rating: stars);
    if (_orderHistory.isNotEmpty && _orderHistory.first.orderNumber == _activeOrder!.orderNumber) {
      _orderHistory[0] = _activeOrder!;
    }
    notifyListeners();
  }

  void viewHistoricalOrder(CustomerOrder order) {
    _activeOrder = order;
    notifyListeners();
  }
}
