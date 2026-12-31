import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../domain/models/order.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_typography.dart';
import '../../core/widgets/app_scope.dart';
import '../../core/widgets/back_icon_button.dart';
import '../../core/widgets/primary_button.dart';

/// C5 · Payment (pay first)
class PaymentScreen extends StatelessWidget {
  const PaymentScreen({super.key});

  IconData _iconFor(PaymentMethod method) {
    return switch (method) {
      PaymentMethod.card => Icons.credit_card_rounded,
      PaymentMethod.bankTransfer => Icons.account_balance_rounded,
      PaymentMethod.ussd => Icons.smartphone_rounded,
    };
  }

  void _handlePay(BuildContext context) {
    final app = AppScope.of(context);
    if (app.selectedPaymentMethod == PaymentMethod.bankTransfer) {
      context.push('/payment/bank-transfer');
      return;
    }
    app.confirmPayment();
    context.go('/order/tracking');
  }

  @override
  Widget build(BuildContext context) {
    final app = AppScope.of(context);
    final total = app.cartTotal > 0 ? app.cartTotal : 11550;

    return Scaffold(
      backgroundColor: AppColors.canvas,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(24, 16, 24, 20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                children: [
                  BackIconButton(onPressed: () => context.pop()),
                  const SizedBox(width: 10),
                  Text('Payment', style: AppTypography.heading(22)),
                ],
              ),
              const SizedBox(height: 18),
              Expanded(
                child: SingleChildScrollView(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Amount to pay',
                        style: AppTypography.body(13, color: AppColors.muted),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        formatNaira(total),
                        style: AppTypography.mono(
                          36,
                          weight: FontWeight.w700,
                          color: AppColors.ink,
                          height: 1.15,
                        ),
                      ),
                      const SizedBox(height: 16),
                      // Pay-first notice
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: AppColors.amberSoft,
                          borderRadius: BorderRadius.circular(16),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                const Icon(
                                  Icons.lock_outline_rounded,
                                  size: 18,
                                  color: AppColors.amber,
                                ),
                                const SizedBox(width: 8),
                                Text(
                                  'Payment comes first',
                                  style: AppTypography.body(
                                    14,
                                    weight: FontWeight.w700,
                                    color: AppColors.amber,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 6),
                            Text(
                              'Your order goes to the kitchen only after payment is confirmed. Nothing is delivered unpaid.',
                              style: AppTypography.body(
                                13,
                                color: AppColors.ink,
                                height: 1.45,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 18),
                      Text(
                        'Choose how to pay',
                        style: AppTypography.body(
                          14,
                          weight: FontWeight.w700,
                          color: AppColors.ink,
                        ),
                      ),
                      const SizedBox(height: 10),
                      for (final method in PaymentMethod.values) ...[
                        _PaymentMethodTile(
                          icon: _iconFor(method),
                          title: method.title,
                          subtitle: method.subtitle,
                          selected: app.selectedPaymentMethod == method,
                          onTap: () => app.setPaymentMethod(method),
                        ),
                        const SizedBox(height: 10),
                      ],
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 12),
              PrimaryButton(
                label: 'Pay ${formatNaira(total)}',
                onPressed: () => _handlePay(context),
              ),
              const SizedBox(height: 12),
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  const Icon(
                    Icons.lock_outline_rounded,
                    size: 14,
                    color: AppColors.muted,
                  ),
                  const SizedBox(width: 6),
                  Text(
                    'Secured by Paystack',
                    style: AppTypography.body(12.5, color: AppColors.muted),
                  ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _PaymentMethodTile extends StatelessWidget {
  const _PaymentMethodTile({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.selected,
    required this.onTap,
  });

  final IconData icon;
  final String title;
  final String subtitle;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 150),
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(14),
          border: Border.all(
            color: selected ? AppColors.green : AppColors.border,
            width: selected ? 2 : 1,
          ),
        ),
        child: Row(
          children: [
            Container(
              width: 40,
              height: 40,
              decoration: BoxDecoration(
                color: selected ? AppColors.greenSoft : AppColors.canvas,
                shape: BoxShape.circle,
              ),
              child: Icon(
                icon,
                size: 20,
                color: selected ? AppColors.green : AppColors.muted,
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: AppTypography.body(
                      15,
                      weight: FontWeight.w700,
                      color: AppColors.ink,
                    ),
                  ),
                  const SizedBox(height: 2),
                  Text(
                    subtitle,
                    style: AppTypography.body(12.5, color: AppColors.muted),
                  ),
                ],
              ),
            ),
            Container(
              width: 22,
              height: 22,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                color: selected ? AppColors.green : Colors.transparent,
                border: Border.all(
                  color: selected ? AppColors.green : AppColors.border,
                  width: 1.8,
                ),
              ),
              child: selected
                  ? Center(
                      child: Container(
                        width: 8,
                        height: 8,
                        decoration: const BoxDecoration(
                          color: Colors.white,
                          shape: BoxShape.circle,
                        ),
                      ),
                    )
                  : null,
            ),
          ],
        ),
      ),
    );
  }
}
