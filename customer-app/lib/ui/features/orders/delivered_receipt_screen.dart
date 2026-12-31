import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_typography.dart';
import '../../core/widgets/app_scope.dart';
import '../../core/widgets/primary_button.dart';

/// C8 · Delivered -> confirm + receipt
class DeliveredReceiptScreen extends StatelessWidget {
  const DeliveredReceiptScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final app = AppScope.of(context);
    final order = app.activeOrder ?? app.lastCompletedOrder;
    if (order == null) {
      return Scaffold(
        backgroundColor: AppColors.canvas,
        body: Center(
          child: PrimaryButton(
            label: 'Back to menu',
            onPressed: () => context.go('/menu'),
          ),
        ),
      );
    }

    final whatsapp = app.account?.whatsappMasked ?? 'WhatsApp ••• 4417';

    return Scaffold(
      backgroundColor: AppColors.canvas,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(24, 16, 24, 24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Expanded(
                child: SingleChildScrollView(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      // Delivery confirmation card
                      Container(
                        padding: const EdgeInsets.all(18),
                        decoration: BoxDecoration(
                          color: AppColors.greenSoft,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: AppColors.green, width: 1.5),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              order.deliveryConfirmed == true
                                  ? 'Delivery confirmed'
                                  : (order.deliveryConfirmed == false
                                      ? 'Staff alerted to Table ${order.tableNumber}'
                                      : 'Did you receive everything?'),
                              style: AppTypography.heading(20, color: AppColors.ink),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              'Delivered to Table ${order.tableNumber} at ${order.deliveredAtLabel} by ${order.runnerName}',
                              style: AppTypography.body(13, color: AppColors.muted),
                            ),
                            const SizedBox(height: 12),
                            PrimaryButton(
                              label: 'Yes, all received',
                              height: 44,
                              onPressed: () => app.confirmDelivery(true),
                            ),
                            const SizedBox(height: 8),
                            SecondaryButton(
                              label: 'Something is missing',
                              height: 44,
                              onPressed: () {
                                app.confirmDelivery(false);
                                ScaffoldMessenger.of(context).showSnackBar(
                                  SnackBar(
                                    content: Text(
                                      'Issue flagged — a manager is coming to Table ${order.tableNumber}.',
                                    ),
                                  ),
                                );
                              },
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 12),

                      // Receipt card
                      Container(
                        padding: const EdgeInsets.all(18),
                        decoration: BoxDecoration(
                          color: AppColors.surface,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: AppColors.border),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                Expanded(
                                  child: Text(
                                    'Receipt #${order.orderNumber}',
                                    style: AppTypography.body(
                                      15,
                                      weight: FontWeight.w700,
                                      color: AppColors.ink,
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                    horizontal: 10,
                                    vertical: 4,
                                  ),
                                  decoration: BoxDecoration(
                                    color: AppColors.greenSoft,
                                    borderRadius: BorderRadius.circular(999),
                                  ),
                                  child: Text(
                                    'PAID',
                                    style: AppTypography.body(
                                      11,
                                      weight: FontWeight.w700,
                                      color: AppColors.green,
                                      letterSpacing: 0.5,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 12),
                            for (final item in order.items) ...[
                              Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Expanded(
                                    child: Text(
                                      item.name,
                                      style: AppTypography.body(13.5, color: AppColors.ink),
                                    ),
                                  ),
                                  Text(
                                    formatNaira(item.lineTotal),
                                    style: AppTypography.mono(
                                      13.5,
                                      weight: FontWeight.w500,
                                      color: AppColors.ink,
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 8),
                            ],
                            Row(
                              children: [
                                Expanded(
                                  child: Text(
                                    'Service charge',
                                    style: AppTypography.body(13.5, color: AppColors.muted),
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Text(
                                  formatNaira(order.serviceCharge),
                                  style: AppTypography.mono(
                                    13.5,
                                    weight: FontWeight.w500,
                                    color: AppColors.ink,
                                  ),
                                ),
                              ],
                            ),
                            const Padding(
                              padding: EdgeInsets.symmetric(vertical: 10),
                              child: Divider(height: 1),
                            ),
                            Row(
                              children: [
                                Expanded(
                                  child: Text(
                                    'Total paid',
                                    style: AppTypography.body(
                                      16,
                                      weight: FontWeight.w700,
                                      color: AppColors.ink,
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Text(
                                  formatNaira(order.total),
                                  style: AppTypography.mono(
                                    16,
                                    weight: FontWeight.w700,
                                    color: AppColors.ink,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 8),
                            Row(
                              children: [
                                Expanded(
                                  child: Text(
                                    'Method',
                                    style: AppTypography.body(13, color: AppColors.muted),
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Text(
                                  order.paymentMethodLabel,
                                  style: AppTypography.mono(
                                    13,
                                    weight: FontWeight.w500,
                                    color: AppColors.muted,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 10),
                            Text(
                              'Saved to account ${order.accountNumber} · copy sent to $whatsapp',
                              style: AppTypography.body(
                                12.5,
                                color: AppColors.muted,
                                height: 1.4,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 12),

                      // Rating card
                      Container(
                        padding: const EdgeInsets.all(18),
                        decoration: BoxDecoration(
                          color: AppColors.surface,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: AppColors.border),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'How was everything?',
                              style: AppTypography.body(
                                15,
                                weight: FontWeight.w700,
                                color: AppColors.ink,
                              ),
                            ),
                            const SizedBox(height: 10),
                            Row(
                              children: List.generate(5, (index) {
                                final starValue = index + 1;
                                final filled = starValue <= (order.rating == 0 ? 4 : order.rating);
                                return GestureDetector(
                                  onTap: () => app.setOrderRating(starValue),
                                  child: Padding(
                                    padding: const EdgeInsets.only(right: 8),
                                    child: Icon(
                                      filled ? Icons.star_rounded : Icons.star_border_rounded,
                                      size: 30,
                                      color: filled ? AppColors.amber : AppColors.border,
                                    ),
                                  ),
                                );
                              }),
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 16),
              SecondaryButton(
                label: 'Order again',
                onPressed: () => context.go('/menu'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
