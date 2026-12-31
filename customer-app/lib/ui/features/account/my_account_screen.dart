import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_typography.dart';
import '../../core/widgets/app_scope.dart';
import '../../core/widgets/back_icon_button.dart';
import '../../core/widgets/member_card.dart';
import '../../core/widgets/primary_button.dart';

/// C9 · My account
class MyAccountScreen extends StatelessWidget {
  const MyAccountScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final app = AppScope.of(context);
    final account = app.account;
    if (account == null) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        app.signInDemoReturningUser();
      });
      return const Scaffold(backgroundColor: AppColors.canvas);
    }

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
                  BackIconButton(
                    onPressed: () => context.canPop() ? context.pop() : context.go('/menu'),
                  ),
                  const SizedBox(width: 12),
                  Text('My account', style: AppTypography.heading(26)),
                ],
              ),
              const SizedBox(height: 14),
              Expanded(
                child: SingleChildScrollView(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.stretch,
                    children: [
                      MemberCard(account: account),
                      const SizedBox(height: 12),
                      // Stats row
                      Row(
                        children: [
                          Expanded(
                            child: _StatBox(
                              value: '${account.ordersCount}',
                              label: 'Orders',
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: _StatBox(
                              value: '${account.pitchBookingsCount}',
                              label: 'Pitch bookings',
                            ),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: _StatBox(
                              value: account.memberSince,
                              label: 'Joined',
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      // Recent orders
                      Container(
                        padding: const EdgeInsets.all(18),
                        decoration: BoxDecoration(
                          color: AppColors.surface,
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: AppColors.border),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'RECENT ORDERS',
                              style: AppTypography.mono(
                                11,
                                weight: FontWeight.w700,
                                color: AppColors.muted,
                                letterSpacing: 0.6,
                              ),
                            ),
                            const SizedBox(height: 12),
                            for (var i = 0; i < app.orderHistory.take(3).length; i++) ...[
                              Builder(
                                builder: (context) {
                                  final order = app.orderHistory[i];
                                  return InkWell(
                                    onTap: () {
                                      app.viewHistoricalOrder(order);
                                      context.push('/order/delivered');
                                    },
                                    borderRadius: BorderRadius.circular(10),
                                    child: Padding(
                                      padding: const EdgeInsets.symmetric(vertical: 4),
                                      child: Row(
                                        children: [
                                          Expanded(
                                            child: Column(
                                              crossAxisAlignment: CrossAxisAlignment.start,
                                              children: [
                                                Text(
                                                  'Order #${order.orderNumber}',
                                                  style: AppTypography.body(
                                                    14,
                                                    weight: FontWeight.w700,
                                                    color: AppColors.ink,
                                                  ),
                                                ),
                                                const SizedBox(height: 2),
                                                Text(
                                                  order.dateLabel,
                                                  style: AppTypography.body(
                                                    12,
                                                    color: AppColors.muted,
                                                  ),
                                                ),
                                              ],
                                            ),
                                          ),
                                          Text(
                                            formatNaira(order.total),
                                            style: AppTypography.mono(
                                              14,
                                              weight: FontWeight.w700,
                                              color: AppColors.ink,
                                            ),
                                          ),
                                          const SizedBox(width: 8),
                                          const Icon(
                                            Icons.chevron_right_rounded,
                                            size: 18,
                                            color: AppColors.muted,
                                          ),
                                        ],
                                      ),
                                    ),
                                  );
                                },
                              ),
                              if (i < app.orderHistory.take(3).length - 1)
                                const SizedBox(height: 10),
                            ],
                          ],
                        ),
                      ),
                      const SizedBox(height: 12),
                      // Settings card
                      Container(
                        padding: const EdgeInsets.all(18),
                        decoration: BoxDecoration(
                          color: AppColors.surface,
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: AppColors.border),
                        ),
                        child: Column(
                          children: [
                            Row(
                              children: [
                                Expanded(
                                  child: Text(
                                    'Phone',
                                    style: AppTypography.body(14, color: AppColors.ink),
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Text(
                                  account.phoneMasked,
                                  style: AppTypography.body(
                                    14,
                                    weight: FontWeight.w500,
                                    color: AppColors.muted,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 12),
                            GestureDetector(
                              onTap: app.toggleWhatsAppReceipts,
                              child: Row(
                                children: [
                                  Expanded(
                                    child: Text(
                                      'Receipts on WhatsApp',
                                      style: AppTypography.body(14, color: AppColors.ink),
                                    ),
                                  ),
                                  const SizedBox(width: 8),
                                  Text(
                                    account.receiptsOnWhatsApp ? 'On' : 'Off',
                                    style: AppTypography.body(
                                      14,
                                      weight: FontWeight.w500,
                                      color: account.receiptsOnWhatsApp
                                          ? AppColors.green
                                          : AppColors.muted,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),
                      SecondaryButton(
                        label: 'Log out',
                        onPressed: () {
                          app.logOut();
                          context.go('/');
                        },
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _StatBox extends StatelessWidget {
  const _StatBox({
    required this.value,
    required this.label,
  });

  final String value;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 14),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          FittedBox(
            fit: BoxFit.scaleDown,
            alignment: Alignment.centerLeft,
            child: Text(
              value,
              style: AppTypography.mono(
                17,
                weight: FontWeight.w700,
                color: AppColors.ink,
              ),
            ),
          ),
          const SizedBox(height: 2),
          Text(
            label,
            style: AppTypography.body(12, color: AppColors.muted),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
        ],
      ),
    );
  }
}
