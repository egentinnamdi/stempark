import '../../domain/models/customer_account.dart';
import '../../domain/models/menu_item.dart';
import '../../domain/models/order.dart';
import '../../domain/models/table_info.dart';
import '../../ui/core/theme/app_colors.dart';

/// Local mock repository mirroring exact STEM PARK Life Camp menu, tables, and sample data.
/// Designed cleanly behind a repository boundary so real API services can be swapped in later.
class StemParkRepository {
  static const Map<String, TableInfo> tablesByCode = {
    '4F2K': TableInfo(number: '07', code: '4F2K', status: TableStatus.open),
    '7M9P': TableInfo(number: '04', code: '7M9P', status: TableStatus.open),
    '8B3N': TableInfo(number: '11', code: '8B3N', status: TableStatus.open),
    '9X0C': TableInfo(number: '09', code: '9X0C', status: TableStatus.closed),
    'OLD1': TableInfo(number: '07', code: 'OLD1', status: TableStatus.invalid),
  };

  TableInfo? lookupTableByCode(String rawCode) {
    final normalized = rawCode.trim().toUpperCase();
    return tablesByCode[normalized];
  }

  List<MenuItem> getMenuItems() {
    return const [
      MenuItem(
        id: 'jollof-chicken',
        name: 'Jollof rice & chicken',
        shortDescription: 'Party jollof, grilled chicken, dodo',
        fullDescription:
            'Smoky party jollof with a grilled chicken quarter and fried plantain (dodo).',
        price: 4500,
        category: MenuCategory.mains,
        photoTint: AppColors.amberSoft,
        hasSpiceChoice: true,
        extraOption: ExtraOption(
          id: 'extra-chicken',
          label: 'Extra protein (chicken)',
          price: 1500,
        ),
      ),
      MenuItem(
        id: 'beef-suya',
        name: 'Beef suya platter',
        shortDescription: 'Spiced beef, onions, yaji',
        fullDescription:
            'Flame-grilled spiced beef strips served hot with red onions, fresh cabbage and house yaji.',
        price: 6000,
        category: MenuCategory.grills,
        photoTint: AppColors.redSoft,
        hasSpiceChoice: true,
        extraOption: ExtraOption(
          id: 'extra-suya',
          label: 'Extra beef portion',
          price: 2000,
        ),
      ),
      MenuItem(
        id: 'grilled-croaker',
        name: 'Grilled croaker fish',
        shortDescription: 'Sold out tonight',
        fullDescription:
            'Whole charcoal-grilled croaker marinated in herbs and served with bole or chips.',
        price: 12000,
        category: MenuCategory.grills,
        photoTint: AppColors.blueSoft,
        isSoldOut: true,
        hasSpiceChoice: true,
      ),
      MenuItem(
        id: 'goat-pepper-soup',
        name: 'Goat meat pepper soup',
        shortDescription: 'Hot and spicy, with uziza',
        fullDescription:
            'Slow-simmered tender goat meat in aromatic Nigerian pepper soup broth with fresh uziza leaf.',
        price: 4000,
        category: MenuCategory.soups,
        photoTint: AppColors.greenSoft,
        hasSpiceChoice: true,
        extraOption: ExtraOption(
          id: 'extra-yam',
          label: 'Side of boiled yam',
          price: 1200,
        ),
      ),
      MenuItem(
        id: 'small-chops-tray',
        name: 'Small chops tray',
        shortDescription: 'Puff-puff, samosa, spring rolls, gizzard',
        fullDescription:
            'Golden puff-puff, crispy samosas, vegetable spring rolls and peppered gizzard for sharing.',
        price: 5500,
        category: MenuCategory.smallChops,
        photoTint: AppColors.amberSoft,
        hasSpiceChoice: false,
      ),
      MenuItem(
        id: 'chapman',
        name: 'Chapman',
        shortDescription: 'House mocktail, cucumber, citrus',
        fullDescription:
            'Chilled signature STEM PARK Chapman with fresh cucumber ribbons, citrus and bitters.',
        price: 2500,
        category: MenuCategory.drinks,
        photoTint: AppColors.redSoft,
        hasSpiceChoice: false,
      ),
      MenuItem(
        id: 'bottled-water',
        name: 'Bottled water',
        shortDescription: 'Chilled 75cl spring water',
        fullDescription: 'Chilled 75cl table water served straight to your table.',
        price: 500,
        category: MenuCategory.drinks,
        photoTint: AppColors.blueSoft,
        hasSpiceChoice: false,
      ),
    ];
  }

  CustomerAccount getDefaultAccount() {
    return const CustomerAccount(
      accountNumber: 'SP-204817',
      fullName: 'Adaeze Nwosu',
      phoneDisplay: '+234 803 000 4417',
      phoneMasked: '+234 803 ••• 4417',
      whatsappMasked: 'WhatsApp ••• 4417',
      memberSince: 'Oct 2026',
      email: 'adaeze@example.com',
      receiptsOnWhatsApp: true,
      ordersCount: 12,
      pitchBookingsCount: 3,
    );
  }

  List<CustomerOrder> getInitialOrderHistory() {
    return const [
      CustomerOrder(
        orderNumber: '4821',
        tableNumber: '07',
        accountNumber: 'SP-204817',
        items: [
          OrderLineItem(name: 'Jollof rice & chicken', quantity: 1, lineTotal: 4500),
          OrderLineItem(name: 'Beef suya platter', quantity: 1, lineTotal: 6000),
          OrderLineItem(name: 'Bottled water', quantity: 1, lineTotal: 500),
        ],
        subtotal: 11000,
        serviceCharge: 550,
        total: 11550,
        paymentMethodLabel: 'Card ••4021',
        paidAtLabel: 'Card · 7:42 pm',
        kitchenStartedLabel: 'Kitchen started 7:43 pm',
        dateLabel: 'Today · Table 07',
        stage: OrderStage.delivered,
        deliveryConfirmed: true,
        rating: 4,
      ),
      CustomerOrder(
        orderNumber: '4610',
        tableNumber: '04',
        accountNumber: 'SP-204817',
        items: [
          OrderLineItem(name: 'Jollof rice & chicken', quantity: 1, lineTotal: 4500),
          OrderLineItem(name: 'Beef suya platter', quantity: 1, lineTotal: 6000),
          OrderLineItem(name: 'Bottled water', quantity: 1, lineTotal: 500),
        ],
        subtotal: 11000,
        serviceCharge: 550,
        total: 11550,
        paymentMethodLabel: 'Card ••4021',
        paidAtLabel: 'Card · 6:15 pm',
        kitchenStartedLabel: 'Kitchen started 6:16 pm',
        dateLabel: '28 Sep · Table 04',
        stage: OrderStage.delivered,
        deliveryConfirmed: true,
        rating: 5,
      ),
      CustomerOrder(
        orderNumber: '4377',
        tableNumber: '11',
        accountNumber: 'SP-204817',
        items: [
          OrderLineItem(name: 'Goat meat pepper soup', quantity: 1, lineTotal: 4000),
          OrderLineItem(name: 'Chapman', quantity: 1, lineTotal: 2500),
        ],
        subtotal: 6500,
        serviceCharge: 325,
        total: 6825,
        paymentMethodLabel: 'Bank transfer',
        paidAtLabel: 'Transfer · 8:05 pm',
        kitchenStartedLabel: 'Kitchen started 8:06 pm',
        dateLabel: '21 Sep · Table 11',
        stage: OrderStage.delivered,
        deliveryConfirmed: true,
        rating: 5,
      ),
    ];
  }
}
