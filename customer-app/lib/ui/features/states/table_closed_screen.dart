import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_typography.dart';
import '../../core/widgets/app_scope.dart';
import '../../core/widgets/primary_button.dart';

/// State · Table closed by admin (62:182)
class TableClosedScreen extends StatelessWidget {
  const TableClosedScreen({super.key, this.tableNumber});

  final String? tableNumber;

  @override
  Widget build(BuildContext context) {
    final app = AppScope.of(context);
    final numLabel = tableNumber ?? app.currentTable.number;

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
                      color: AppColors.border,
                      shape: BoxShape.circle,
                    ),
                    child: Text(
                      numLabel,
                      style: AppTypography.heading(32, color: AppColors.muted),
                    ),
                  ),
                  const SizedBox(height: 18),
                  Text(
                    'Table $numLabel is closed right now',
                    style: AppTypography.heading(28, height: 1.15),
                    textAlign: TextAlign.center,
                  ),
                  const SizedBox(height: 10),
                  Text(
                    'Please sit at any open table and scan the QR on it. Your account and cart are kept.',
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
                label: 'Scan another table',
                onPressed: () => context.go('/table-code'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
