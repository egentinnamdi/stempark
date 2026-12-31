import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_typography.dart';
import '../../core/widgets/back_icon_button.dart';
import '../../core/widgets/primary_button.dart';

/// State · Payment failed (5:440)
class PaymentFailedScreen extends StatelessWidget {
  const PaymentFailedScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.canvas,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(24, 16, 24, 24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                children: [
                  BackIconButton(
                    onPressed: () => context.canPop() ? context.pop() : context.go('/payment'),
                  ),
                  const SizedBox(width: 10),
                  Text('Payment', style: AppTypography.heading(22)),
                ],
              ),
              const SizedBox(height: 18),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: AppColors.redSoft,
                  borderRadius: BorderRadius.circular(16),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        const Icon(
                          Icons.warning_amber_rounded,
                          size: 18,
                          color: AppColors.red,
                        ),
                        const SizedBox(width: 8),
                        Text(
                          "Payment didn't go through",
                          style: AppTypography.body(
                            15,
                            weight: FontWeight.w700,
                            color: AppColors.red,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Text(
                      'You have not been charged and nothing was sent to the kitchen. Try again or use another method.',
                      style: AppTypography.body(13, color: AppColors.ink, height: 1.45),
                    ),
                  ],
                ),
              ),
              const Spacer(),
              PrimaryButton(
                label: 'Try again',
                onPressed: () => context.go('/payment'),
              ),
              const SizedBox(height: 10),
              SecondaryButton(
                label: 'Use another method',
                onPressed: () => context.go('/payment'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
