import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_typography.dart';
import '../../core/widgets/app_scope.dart';
import '../../core/widgets/back_icon_button.dart';
import '../../core/widgets/primary_button.dart';

/// C6 · Bank transfer (waiting)
class BankTransferScreen extends StatefulWidget {
  const BankTransferScreen({super.key});

  @override
  State<BankTransferScreen> createState() => _BankTransferScreenState();
}

class _BankTransferScreenState extends State<BankTransferScreen> {
  static const String _accountNo = '7812 345 690';
  int _remainingSeconds = 29 * 60 + 41;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 1), (t) {
      if (!mounted) return;
      if (_remainingSeconds > 0) {
        setState(() => _remainingSeconds--);
      } else {
        t.cancel();
      }
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  Future<void> _copyAccountNumber() async {
    await Clipboard.setData(const ClipboardData(text: '7812345690'));
    if (!mounted) return;
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(
        content: Text('Account number copied to clipboard'),
        duration: Duration(seconds: 2),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final app = AppScope.of(context);
    final total = app.cartTotal > 0 ? app.cartTotal : 11550;
    final mins = (_remainingSeconds ~/ 60).toString().padLeft(2, '0');
    final secs = (_remainingSeconds % 60).toString().padLeft(2, '0');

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
                  BackIconButton(onPressed: () => context.pop()),
                  const SizedBox(width: 10),
                  Text('Bank transfer', style: AppTypography.heading(22)),
                ],
              ),
              const SizedBox(height: 16),
              Expanded(
                child: SingleChildScrollView(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Transfer details card
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(18),
                        decoration: BoxDecoration(
                          color: AppColors.surface,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: AppColors.border),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Transfer exactly',
                              style: AppTypography.body(13, color: AppColors.muted),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              formatNaira(total),
                              style: AppTypography.mono(
                                32,
                                weight: FontWeight.w700,
                                color: AppColors.ink,
                              ),
                            ),
                            const Padding(
                              padding: EdgeInsets.symmetric(vertical: 14),
                              child: Divider(height: 1),
                            ),
                            Text('Bank', style: AppTypography.body(12, color: AppColors.muted)),
                            const SizedBox(height: 2),
                            Text(
                              'Wema Bank',
                              style: AppTypography.body(16, weight: FontWeight.w700),
                            ),
                            const SizedBox(height: 12),
                            Row(
                              children: [
                                Expanded(
                                  child: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      Text(
                                        'Account number',
                                        style: AppTypography.body(12, color: AppColors.muted),
                                      ),
                                      const SizedBox(height: 2),
                                      Text(
                                        _accountNo,
                                        style: AppTypography.mono(16, weight: FontWeight.w700),
                                      ),
                                    ],
                                  ),
                                ),
                                IconButton(
                                  onPressed: _copyAccountNumber,
                                  icon: const Icon(
                                    Icons.copy_rounded,
                                    size: 20,
                                    color: AppColors.green,
                                  ),
                                  tooltip: 'Copy account number',
                                ),
                              ],
                            ),
                            const SizedBox(height: 12),
                            Text(
                              'Account name',
                              style: AppTypography.body(12, color: AppColors.muted),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              'STEM PARK / Paystack',
                              style: AppTypography.body(16, weight: FontWeight.w700),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 14),
                      // Countdown notice
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: AppColors.blueSoft,
                          borderRadius: BorderRadius.circular(16),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              children: [
                                const Icon(
                                  Icons.access_time_rounded,
                                  size: 18,
                                  color: AppColors.blue,
                                ),
                                const SizedBox(width: 8),
                                Text(
                                  'Account expires in $mins:$secs',
                                  style: AppTypography.body(
                                    14,
                                    weight: FontWeight.w700,
                                    color: AppColors.blue,
                                  ),
                                ),
                              ],
                            ),
                            const SizedBox(height: 6),
                            Text(
                              'Waiting for your transfer… we confirm automatically. Keep this screen open.',
                              style: AppTypography.body(
                                13,
                                color: AppColors.ink,
                                height: 1.45,
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 12),
                      Text(
                        'Example details. Paystack generates a new account for every order.',
                        style: AppTypography.body(12, color: AppColors.muted, height: 1.4),
                      ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 16),
              SecondaryButton(
                label: "I've sent the money",
                onPressed: () {
                  app.confirmPayment();
                  context.go('/order/tracking');
                },
              ),
            ],
          ),
        ),
      ),
    );
  }
}
