import 'menu_item.dart';

class CartItem {
  const CartItem({
    required this.id,
    required this.menuItem,
    this.quantity = 1,
    this.spiceLevel = SpiceLevel.medium,
    this.includeExtra = false,
    this.note = '',
    this.removedBecauseSoldOut = false,
  });

  final String id;
  final MenuItem menuItem;
  final int quantity;
  final SpiceLevel spiceLevel;
  final bool includeExtra;
  final String note;
  final bool removedBecauseSoldOut;

  int get unitPrice =>
      menuItem.price + (includeExtra && menuItem.extraOption != null ? menuItem.extraOption!.price : 0);

  int get lineTotal => unitPrice * quantity;

  CartItem copyWith({
    int? quantity,
    SpiceLevel? spiceLevel,
    bool? includeExtra,
    String? note,
    bool? removedBecauseSoldOut,
  }) {
    return CartItem(
      id: id,
      menuItem: menuItem,
      quantity: quantity ?? this.quantity,
      spiceLevel: spiceLevel ?? this.spiceLevel,
      includeExtra: includeExtra ?? this.includeExtra,
      note: note ?? this.note,
      removedBecauseSoldOut: removedBecauseSoldOut ?? this.removedBecauseSoldOut,
    );
  }
}
