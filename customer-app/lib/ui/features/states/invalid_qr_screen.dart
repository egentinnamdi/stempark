import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_typography.dart';
import '../../core/widgets/primary_button.dart';

/// State · Old QR scanned (replaced by admin) (62:166)
class InvalidQrScreen extends StatelessWidget {
  const InvalidQrScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.canvas,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(24, 24, 24, 24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Spacer(),
              Column(
                children: [
                  Container(
                    width: 72,
                    height: 72,
                    alignment: Alignment.center,
                    decoration: const BoxDecoration(
                      color: AppColors.redSoft,
                      shape: BoxShape.circle,
                    ),
                    child: Text(
                      '!',
                      style: AppTypography.heading(32, color: AppColors.red),
                    ),
                  ),
                  const SizedBox(height: 18),
                  Text(
                    'This code is no longer valid',
                    style: AppTypography.heading(28, height: 1.15),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 10),
                  Text(
                    'The plate on this table was replaced. Scan the new plate on your table, or type the code printed under it.',
                    style: AppTypography.body(
                      15,
                      color: AppColors.muted,
                      height: 1.45,
                    ),
                    textAlign: TextAlign.center,
                  ),
                ],
              ),
              const Spacer(),
              PrimaryButton(
                label: 'Type the table code',
                onPressed: () => context.go('/table-code'),
              ),
              const SizedBox(height: 14),
              Text(
                'Still stuck? Wave to any staff member in a STEM PARK shirt.',
                style: AppTypography.body(13, color: AppColors.muted, height: 1.4),
                textAlign: TextAlign.center,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
