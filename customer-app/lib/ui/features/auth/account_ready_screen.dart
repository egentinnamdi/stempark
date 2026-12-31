import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_typography.dart';
import '../../core/widgets/app_scope.dart';
import '../../core/widgets/member_card.dart';
import '../../core/widgets/primary_button.dart';
import '../../core/widgets/table_pill.dart';

/// C0d · Account ready
class AccountReadyScreen extends StatelessWidget {
  const AccountReadyScreen({super.key});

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
          padding: const EdgeInsets.fromLTRB(24, 16, 24, 24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Align(
                alignment: Alignment.centerRight,
                child: TablePill(tableNumber: app.currentTable.number),
              ),
              const SizedBox(height: 12),
              Expanded(
                child: SingleChildScrollView(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        width: 64,
                        height: 64,
                        decoration: const BoxDecoration(
                          color: AppColors.greenSoft,
                          shape: BoxShape.circle,
                        ),
                        child: const Icon(
                          Icons.check_rounded,
                          size: 32,
                          color: AppColors.green,
                        ),
                      ),
                      const SizedBox(height: 16),
                      Text(
                        "You're all set, ${account.firstName}",
                        style: AppTypography.heading(32, height: 1.15),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        'This is your STEM PARK account number. It is yours alone and never changes.',
                        style: AppTypography.body(15, color: AppColors.muted, height: 1.45),
                      ),
                      const SizedBox(height: 18),
                      MemberCard(account: account),
                      const SizedBox(height: 16),
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: AppColors.surface,
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: AppColors.border),
                        ),
                        child: const Column(
                          children: [
                            _ReadyInfoRow(
                              icon: Icons.receipt_long_outlined,
                              title: 'Every order is saved to it',
                              subtitle: 'Find receipts any time under My account',
                            ),
                            SizedBox(height: 12),
                            _ReadyInfoRow(
                              icon: Icons.badge_outlined,
                              title: 'Quote it if you need help',
                              subtitle: 'Staff look you up by number, not by name',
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
                label: 'Start ordering · Table ${app.currentTable.number}',
                onPressed: () => context.go('/menu'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _ReadyInfoRow extends StatelessWidget {
  const _ReadyInfoRow({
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
                style: AppTypography.body(13, color: AppColors.muted),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
