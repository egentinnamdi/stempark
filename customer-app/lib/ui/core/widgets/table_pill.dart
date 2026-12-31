import 'package:flutter/material.dart';
import '../theme/app_colors.dart';
import '../theme/app_typography.dart';

class TablePill extends StatelessWidget {
  const TablePill({
    super.key,
    required this.tableNumber,
    this.onTap,
  });

  final String tableNumber;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final pill = Container(
      height: 32,
      padding: const EdgeInsets.symmetric(horizontal: 12),
      decoration: BoxDecoration(
        color: AppColors.navy,
        borderRadius: BorderRadius.circular(999),
      ),
      child: Row(
        mainAxisSize: MainAxisSize.min,
        children: [
          Text(
            'TABLE',
            style: AppTypography.body(
              10,
              weight: FontWeight.w700,
              color: AppColors.lightMuted,
              letterSpacing: 0.5,
            ),
          ),
          const SizedBox(width: 6),
          Text(
            tableNumber,
            style: AppTypography.mono(
              15,
              weight: FontWeight.w700,
              color: Colors.white,
            ),
          ),
        ],
      ),
    );

    if (onTap == null) return pill;
    return GestureDetector(onTap: onTap, child: pill);
  }
}
