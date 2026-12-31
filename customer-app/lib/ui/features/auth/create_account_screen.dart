import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_typography.dart';
import '../../core/widgets/app_scope.dart';
import '../../core/widgets/app_text_field.dart';
import '../../core/widgets/back_icon_button.dart';
import '../../core/widgets/primary_button.dart';
import '../../core/widgets/table_pill.dart';

/// C0c · Create account (first time only)
class CreateAccountScreen extends StatefulWidget {
  const CreateAccountScreen({super.key});

  @override
  State<CreateAccountScreen> createState() => _CreateAccountScreenState();
}

class _CreateAccountScreenState extends State<CreateAccountScreen> {
  final TextEditingController _nameController = TextEditingController();
  final TextEditingController _emailController = TextEditingController();
  bool _whatsappReceipts = true;

  @override
  void dispose() {
    _nameController.dispose();
    _emailController.dispose();
    super.dispose();
  }

  void _createAccount() {
    final app = AppScope.of(context);
    app.completeAccountCreation(
      fullName: _nameController.text,
      email: _emailController.text,
      receiptsOnWhatsApp: _whatsappReceipts,
    );
    context.go('/login/ready');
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
                  BackIconButton(onPressed: () => context.pop()),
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
                        'Create your account',
                        style: AppTypography.heading(32, height: 1.15),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        'Only once. Next time you just enter your phone number.',
                        style: AppTypography.body(15, color: AppColors.muted, height: 1.45),
                      ),
                      const SizedBox(height: 18),
                      AppTextField(
                        label: 'Full name',
                        hintText: 'Adaeze Nwosu',
                        controller: _nameController,
                        textInputAction: TextInputAction.next,
                      ),
                      const SizedBox(height: 14),
                      AppTextField(
                        label: 'Email (optional)',
                        hintText: 'For receipts and offers',
                        controller: _emailController,
                        keyboardType: TextInputType.emailAddress,
                        textInputAction: TextInputAction.done,
                      ),
                      const SizedBox(height: 16),
                      // Phone verified card
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: AppColors.surface,
                          borderRadius: BorderRadius.circular(20),
                          border: Border.all(color: AppColors.border),
                        ),
                        child: Row(
                          children: [
                            Container(
                              width: 40,
                              height: 40,
                              decoration: const BoxDecoration(
                                color: AppColors.greenSoft,
                                shape: BoxShape.circle,
                              ),
                              child: const Icon(
                                Icons.check_rounded,
                                size: 20,
                                color: AppColors.green,
                              ),
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    'Phone verified',
                                    style: AppTypography.body(
                                      15,
                                      weight: FontWeight.w700,
                                      color: AppColors.ink,
                                    ),
                                  ),
                                  const SizedBox(height: 2),
                                  Text(
                                    app.pendingPhoneMasked,
                                    style: AppTypography.mono(
                                      13,
                                      weight: FontWeight.w500,
                                      color: AppColors.muted,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 16),
                      // WhatsApp receipts checkbox row
                      GestureDetector(
                        onTap: () => setState(() => _whatsappReceipts = !_whatsappReceipts),
                        child: Row(
                          children: [
                            AnimatedContainer(
                              duration: const Duration(milliseconds: 150),
                              width: 22,
                              height: 22,
                              decoration: BoxDecoration(
                                color: _whatsappReceipts ? AppColors.green : AppColors.surface,
                                borderRadius: BorderRadius.circular(6),
                                border: Border.all(
                                  color: _whatsappReceipts ? AppColors.green : AppColors.border,
                                  width: 1.5,
                                ),
                              ),
                              child: _whatsappReceipts
                                  ? const Icon(Icons.check_rounded, size: 16, color: Colors.white)
                                  : null,
                            ),
                            const SizedBox(width: 12),
                            Expanded(
                              child: Text(
                                'Send my receipts to WhatsApp on this number',
                                style: AppTypography.body(14, color: AppColors.ink),
                              ),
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
                label: 'Create account',
                onPressed: _createAccount,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
