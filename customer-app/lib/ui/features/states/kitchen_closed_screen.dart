import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_typography.dart';
import '../../core/widgets/primary_button.dart';
import '../../core/widgets/stem_logo_mark.dart';

/// State · Kitchen closed (5:491)
class KitchenClosedScreen extends StatelessWidget {
  const KitchenClosedScreen({super.key});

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
                  const StemLogoMark(width: 80, height: 72),
                  const SizedBox(height: 16),
                  Container(
                    width: 56,
                    height: 56,
                    decoration: const BoxDecoration(
                      color: AppColors.surface,
                      shape: BoxShape.circle,
                    ),
                    child: const Icon(
                      Icons.nightlight_outlined,
                      size: 26,
                      color: AppColors.muted,
                    ),
                  ),
                  const SizedBox(height: 16),
                  Text(
                    "We're closed right now",
                    style: AppTypography.heading(24),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 8),
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 16),
                    child: Text(
                      'Ordering opens at 12:00 pm. The pitch can still be booked.',
                      style: AppTypography.body(
                        14,
                        color: AppColors.muted,
                        height: 1.45,
                      ),
                      textAlign: TextAlign.center,
                    ),
                  ),
                ],
              ),
              const Spacer(),
              SecondaryButton(
                label: 'Book the pitch',
                onPressed: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    const SnackBar(
                      content: Text('Pitch booking opens daily · 7 am – 10 pm'),
                    ),
                  );
                  if (context.canPop()) context.pop();
                },
              ),
            ],
          ),
        ),
      ),
    );
  }
}
