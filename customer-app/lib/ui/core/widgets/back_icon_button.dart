import 'package:flutter/material.dart';
import '../theme/app_colors.dart';

class BackIconButton extends StatelessWidget {
  const BackIconButton({
    super.key,
    required this.onPressed,
    this.icon = Icons.chevron_left_rounded,
  });

  final VoidCallback onPressed;
  final IconData icon;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: AppColors.surface,
      shape: RoundedRectangleBorder(
        borderRadius: BorderRadius.circular(12),
        side: const BorderSide(color: AppColors.border, width: 1),
      ),
      child: InkWell(
        onTap: onPressed,
        borderRadius: BorderRadius.circular(12),
        child: SizedBox(
          width: 40,
          height: 40,
          child: Icon(
            icon,
            size: 22,
            color: AppColors.ink,
          ),
        ),
      ),
    );
  }
}
