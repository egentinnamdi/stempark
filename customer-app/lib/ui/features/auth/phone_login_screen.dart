import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_typography.dart';
import '../../core/widgets/app_scope.dart';
import '../../core/widgets/app_text_field.dart';
import '../../core/widgets/back_icon_button.dart';
import '../../core/widgets/primary_button.dart';
import '../../core/widgets/table_pill.dart';

/// C0a · Log in with phone
class PhoneLoginScreen extends StatefulWidget {
  const PhoneLoginScreen({super.key});

  @override
  State<PhoneLoginScreen> createState() => _PhoneLoginScreenState();
}

class _PhoneLoginScreenState extends State<PhoneLoginScreen> {
  final TextEditingController _phoneController = TextEditingController();

  @override
  void dispose() {
    _phoneController.dispose();
    super.dispose();
  }

  void _sendCode() {
    final app = AppScope.of(context);
    final raw = _phoneController.text.trim();
    app.setPendingPhone(raw.isEmpty ? '+234 803 000 4417' : raw);
    context.push('/login/otp');
  }

  @override
  Widget build(BuildContext context) {
    final app = AppScope.of(context);

    return Scaffold(
      backgroundColor: AppColors.canvas,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(24, 16, 24, 24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  BackIconButton(
                    onPressed: () => context.canPop() ? context.pop() : context.go('/'),
                  ),
                  TablePill(tableNumber: app.currentTable.number),
                ],
              ),
              const SizedBox(height: 16),
              Expanded(
                child: SingleChildScrollView(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Log in to order',
                        style: AppTypography.heading(32, height: 1.15),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        'We text a 6-digit code to your phone. One STEM PARK account for every visit.',
                        style: AppTypography.body(15, color: AppColors.muted, height: 1.45),
                      ),
                      const SizedBox(height: 20),
                      AppTextField(
                        label: 'Phone number',
                        hintText: '+234  803 000 0000',
                        controller: _phoneController,
                        keyboardType: TextInputType.phone,
                        textInputAction: TextInputAction.done,
                      ),
                      const SizedBox(height: 18),
                      // WHAT YOU GET card
                      Container(
                        width: double.infinity,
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
                              'WHAT YOU GET',
                              style: AppTypography.mono(
                                11,
                                weight: FontWeight.w700,
                                color: AppColors.muted,
                                letterSpacing: 0.6,
                              ),
                            ),
                            const SizedBox(height: 14),
                            const _BenefitRow(
                              icon: Icons.badge_outlined,
                              title: 'Your own account number',
                              subtitle: 'Show it at the counter, the pitch and every new world',
                            ),
                            const SizedBox(height: 14),
                            const _BenefitRow(
                              icon: Icons.receipt_long_outlined,
                              title: 'All your receipts in one place',
                              subtitle: 'Every order saved, no paper needed',
                            ),
                            const SizedBox(height: 14),
                            const _BenefitRow(
                              icon: Icons.bolt_rounded,
                              title: 'Faster next time',
                              subtitle: 'Stay logged in on this phone',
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
                label: 'Send code',
                onPressed: _sendCode,
              ),
              const SizedBox(height: 12),
              Text(
                'By continuing you agree to the STEM PARK Terms and Privacy Policy.',
                textAlign: TextAlign.center,
                style: AppTypography.body(12, color: AppColors.muted, height: 1.4),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _BenefitRow extends StatelessWidget {
  const _BenefitRow({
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
      crossAxisAlignment: CrossAxisAlignment.start,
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
                style: AppTypography.body(13, color: AppColors.muted, height: 1.35),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
