import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_typography.dart';
import '../../core/widgets/app_scope.dart';
import '../../core/widgets/primary_button.dart';
import '../../core/widgets/stem_logo_mark.dart';

/// Covers both C1 (new customer landing) and C1b (returning logged-in customer landing).
class TableLandingScreen extends StatelessWidget {
  const TableLandingScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final app = AppScope.of(context);
    final table = app.currentTable;
    final account = app.account;

    return Scaffold(
      backgroundColor: AppColors.canvas,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(24, 16, 24, 24),
          child: account == null
              ? _NewCustomerLanding(tableNumber: table.number)
              : _ReturningCustomerLanding(tableNumber: table.number),
        ),
      ),
    );
  }
}

class _NewCustomerLanding extends StatelessWidget {
  const _NewCustomerLanding({required this.tableNumber});

  final String tableNumber;

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Expanded(
          child: SingleChildScrollView(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                // Dark Hero Card
                Container(
                  padding: const EdgeInsets.all(24),
                  decoration: BoxDecoration(
                    color: AppColors.navy,
                    borderRadius: BorderRadius.circular(24),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          const StemLogoMark(width: 38, height: 34),
                          const SizedBox(width: 10),
                          Text(
                            'STEM PARK',
                            style: AppTypography.heading(
                              18,
                              color: Colors.white,
                              letterSpacing: 0.72,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      Text(
                        'Outdoor Restaurant · Life Camp, Abuja',
                        style: AppTypography.body(13, color: AppColors.lightMuted),
                      ),
                      const SizedBox(height: 12),
                      Text(
                        'YOU ARE AT',
                        style: AppTypography.body(
                          11,
                          weight: FontWeight.w700,
                          color: AppColors.lightMuted,
                          letterSpacing: 0.8,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Table $tableNumber',
                        style: AppTypography.heading(
                          52,
                          color: Colors.white,
                          height: 1.05,
                          letterSpacing: -1.0,
                        ),
                      ),
                      const SizedBox(height: 12),
                      Text(
                        'Order and pay from your phone. We bring everything to your table.',
                        style: AppTypography.body(
                          15,
                          color: AppColors.divider,
                          height: 1.45,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 16),
                // How it works card
                Container(
                  padding: const EdgeInsets.all(18),
                  decoration: BoxDecoration(
                    color: AppColors.surface,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: AppColors.border),
                  ),
                  child: Column(
                    children: [
                      _HowItWorksRow(
                        icon: Icons.shopping_bag_outlined,
                        title: 'Log in once with your phone',
                        subtitle: 'Get your own STEM PARK account number',
                      ),
                      const SizedBox(height: 14),
                      _HowItWorksRow(
                        icon: Icons.lock_outline_rounded,
                        title: 'Pay first, securely',
                        subtitle: 'Card, transfer or USSD via Paystack',
                      ),
                      const SizedBox(height: 14),
                      _HowItWorksRow(
                        icon: Icons.access_time_rounded,
                        title: 'Delivered to Table $tableNumber',
                        subtitle: 'Track your order live on this screen',
                      ),
                    ],
                  ),
                ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),
        PrimaryButton(
          label: 'Log in to order',
          onPressed: () => context.push('/login'),
        ),
        const SizedBox(height: 14),
        Center(
          child: GestureDetector(
            onTap: () => context.push('/table-code'),
            child: Padding(
              padding: const EdgeInsets.symmetric(vertical: 4, horizontal: 8),
              child: Text(
                'QR won’t scan? Type the table code',
                style: AppTypography.body(
                  12.5,
                  weight: FontWeight.w700,
                  color: AppColors.green,
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _ReturningCustomerLanding extends StatelessWidget {
  const _ReturningCustomerLanding({required this.tableNumber});

  final String tableNumber;

  @override
  Widget build(BuildContext context) {
    final app = AppScope.of(context);
    final account = app.account!;
    final lastOrder = app.lastCompletedOrder;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Expanded(
          child: SingleChildScrollView(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                // Dark Hero Card (C1b)
                Container(
                  padding: const EdgeInsets.all(24),
                  decoration: BoxDecoration(
                    color: AppColors.navy,
                    borderRadius: BorderRadius.circular(28),
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          const StemLogoMark(width: 38, height: 34),
                          const SizedBox(width: 10),
                          Text(
                            'STEM PARK',
                            style: AppTypography.heading(
                              18,
                              color: Colors.white,
                              letterSpacing: 0.72,
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      Text(
                        'Welcome back, ${account.firstName}',
                        style: AppTypography.body(
                          15,
                          weight: FontWeight.w500,
                          color: AppColors.divider,
                        ),
                      ),
                      const SizedBox(height: 12),
                      Text(
                        'YOU ARE AT',
                        style: AppTypography.body(
                          12,
                          weight: FontWeight.w700,
                          color: AppColors.lightMuted,
                          letterSpacing: 0.8,
                        ),
                      ),
                      const SizedBox(height: 4),
                      Text(
                        'Table $tableNumber',
                        style: AppTypography.heading(
                          52,
                          color: Colors.white,
                          height: 1.05,
                          letterSpacing: -1.0,
                        ),
                      ),
                      const SizedBox(height: 14),
                      // Account chip
                      GestureDetector(
                        onTap: () => context.push('/account'),
                        child: Container(
                          width: double.infinity,
                          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                          decoration: BoxDecoration(
                            color: AppColors.slate,
                            borderRadius: BorderRadius.circular(14),
                          ),
                          child: Row(
                            children: [
                              const Icon(
                                Icons.badge_outlined,
                                size: 18,
                                color: AppColors.greenBright,
                              ),
                              const SizedBox(width: 10),
                              Expanded(
                                child: Text(
                                  'Account ${account.accountNumber}',
                                  style: AppTypography.mono(
                                    14,
                                    weight: FontWeight.w700,
                                    color: Colors.white,
                                  ),
                                ),
                              ),
                              Text(
                                'Logged in',
                                style: AppTypography.body(
                                  12,
                                  weight: FontWeight.w700,
                                  color: AppColors.greenBright,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 16),
                if (lastOrder != null)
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
                          'YOUR LAST ORDER · ${lastOrder.dateLabel.split('·').first.trim().toUpperCase()}',
                          style: AppTypography.mono(
                            11,
                            weight: FontWeight.w700,
                            color: AppColors.muted,
                            letterSpacing: 0.6,
                          ),
                        ),
                        const SizedBox(height: 14),
                        Row(
                          children: [
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    lastOrder.summaryTitle,
                                    style: AppTypography.body(
                                      15,
                                      weight: FontWeight.w700,
                                      color: AppColors.ink,
                                    ),
                                  ),
                                  const SizedBox(height: 2),
                                  Text(
                                    '${formatNaira(lastOrder.total)} · Table ${lastOrder.tableNumber}',
                                    style: AppTypography.body(
                                      13,
                                      color: AppColors.muted,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(width: 12),
                            SecondaryButton(
                              label: 'Reorder',
                              width: 104,
                              height: 48,
                              onPressed: () {
                                app.reorderLastOrder();
                                context.push('/cart');
                              },
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
              ],
            ),
          ),
        ),
        const SizedBox(height: 16),
        PrimaryButton(
          label: 'See the menu',
          onPressed: () => context.go('/menu'),
        ),
        const SizedBox(height: 14),
        Center(
          child: GestureDetector(
            onTap: () => app.logOut(),
            child: Padding(
              padding: const EdgeInsets.symmetric(vertical: 4, horizontal: 8),
              child: Text(
                'Not ${account.firstName}? Log out',
                style: AppTypography.body(
                  13,
                  weight: FontWeight.w700,
                  color: AppColors.muted,
                ),
              ),
            ),
          ),
        ),
      ],
    );
  }
}

class _HowItWorksRow extends StatelessWidget {
  const _HowItWorksRow({
    required this.icon,
    required this.title,
    required this.subtitle,
  });

  final IconData icon;
  final String title;
  final String subtitle;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Container(
          width: 40,
          height: 40,
          decoration: const BoxDecoration(
            color: AppColors.greenSoft,
            shape: BoxShape.circle,
          ),
          child: Icon(icon, size: 20, color: AppColors.green),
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
                style: AppTypography.body(
                  13,
                  color: AppColors.muted,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
