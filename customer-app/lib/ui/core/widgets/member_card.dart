import 'package:flutter/material.dart';
import '../../../domain/models/customer_account.dart';
import '../theme/app_colors.dart';
import '../theme/app_typography.dart';
import 'stem_logo_mark.dart';

/// Dark navy STEM PARK Member Card used on C0d (Account ready) and C9 (My account).
class MemberCard extends StatelessWidget {
  const MemberCard({
    super.key,
    required this.account,
  });

  final CustomerAccount account;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: AppColors.navy,
        borderRadius: BorderRadius.circular(22),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const StemLogoMark(width: 29, height: 26),
              const SizedBox(width: 8),
              Text(
                'STEM PARK',
                style: AppTypography.heading(
                  15,
                  color: Colors.white,
                  letterSpacing: 0.6,
                ),
              ),
              const Spacer(),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: AppColors.slate,
                  borderRadius: BorderRadius.circular(999),
                ),
                child: Text(
                  'MEMBER',
                  style: AppTypography.mono(
                    10,
                    weight: FontWeight.w700,
                    color: AppColors.greenBright,
                    letterSpacing: 0.6,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Text(
            'ACCOUNT NUMBER',
            style: AppTypography.mono(
              11,
              weight: FontWeight.w500,
              color: AppColors.lightMuted,
              letterSpacing: 0.6,
            ),
          ),
          const SizedBox(height: 4),
          Text(
            account.accountNumber,
            style: AppTypography.mono(
              32,
              weight: FontWeight.w700,
              color: Colors.white,
              letterSpacing: 1.2,
              height: 1.15,
            ),
          ),
          const SizedBox(height: 16),
          // Six brand strand bars
          Row(
            children: [
              for (var i = 0; i < AppColors.sixStrands.length; i++) ...[
                Expanded(
                  child: Container(
                    height: 5,
                    decoration: BoxDecoration(
                      color: AppColors.sixStrands[i],
                      borderRadius: BorderRadius.circular(3),
                    ),
                  ),
                ),
                if (i < AppColors.sixStrands.length - 1) const SizedBox(width: 4),
              ],
            ],
          ),
          const SizedBox(height: 14),
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Expanded(
                child: Text(
                  account.fullName,
                  style: AppTypography.body(
                    15,
                    weight: FontWeight.w500,
                    color: Colors.white,
                  ),
                  overflow: TextOverflow.ellipsis,
                ),
              ),
              const SizedBox(width: 12),
              Text(
                'Member since ${account.memberSince}',
                style: AppTypography.body(
                  12,
                  color: AppColors.lightMuted,
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
