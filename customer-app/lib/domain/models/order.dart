enum PaymentMethod {
  card('Card', 'Visa, Mastercard, Verve'),
  bankTransfer('Bank transfer', 'Pay to a one-time account'),
  ussd('USSD', '*737#, *894# and others');

  const PaymentMethod(this.title, this.subtitle);
  final String title;
  final String subtitle;
}

enum OrderStage {
  paid,
  preparing,
  onItsWay,
  delivered,
}

class OrderLineItem {
  const OrderLineItem({
    required this.name,
    required this.quantity,
    required this.lineTotal,
  });

  final String name;
  final int quantity;
  final int lineTotal;
}

class CustomerOrder {
  const CustomerOrder({
    required this.orderNumber,
    required this.tableNumber,
    required this.accountNumber,
    required this.items,
    required this.subtotal,
    required this.serviceCharge,
    required this.total,
    required this.paymentMethodLabel,
    required this.paidAtLabel,
    required this.kitchenStartedLabel,
    required this.dateLabel,
    this.etaLabel = '15–20 min',
    this.stage = OrderStage.preparing,
    this.deliveredAtLabel = '7:59 pm',
    this.runnerName = 'Chidi O.',
    this.deliveryConfirmed,
    this.rating = 0,
  });

  final String orderNumber;
  final String tableNumber;
  final String accountNumber;
  final List<OrderLineItem> items;
  final int subtotal;
  final int serviceCharge;
  final int total;
  final String paymentMethodLabel;
  final String paidAtLabel;
  final String kitchenStartedLabel;
  final String dateLabel;
  final String etaLabel;
  final OrderStage stage;
  final String deliveredAtLabel;
  final String runnerName;
  final bool? deliveryConfirmed;
  final int rating;

  String get summaryTitle {
    if (items.isEmpty) return 'Order #$orderNumber';
    final extraCount = items.length - 1;
    if (extraCount <= 0) return items.first.name;
    return '${items.first.name} + $extraCount';
  }

  CustomerOrder copyWith({
    OrderStage? stage,
    bool? deliveryConfirmed,
    int? rating,
  }) {
    return CustomerOrder(
      orderNumber: orderNumber,
      tableNumber: tableNumber,
      accountNumber: accountNumber,
      items: items,
      subtotal: subtotal,
      serviceCharge: serviceCharge,
      total: total,
      paymentMethodLabel: paymentMethodLabel,
      paidAtLabel: paidAtLabel,
      kitchenStartedLabel: kitchenStartedLabel,
      dateLabel: dateLabel,
      etaLabel: etaLabel,
      stage: stage ?? this.stage,
      deliveredAtLabel: deliveredAtLabel,
      runnerName: runnerName,
      deliveryConfirmed: deliveryConfirmed ?? this.deliveryConfirmed,
      rating: rating ?? this.rating,
    );
  }
}
