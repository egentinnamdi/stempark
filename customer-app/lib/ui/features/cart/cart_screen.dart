import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_typography.dart';
import '../../core/widgets/account_avatar.dart';
import '../../core/widgets/app_scope.dart';
import '../../core/widgets/app_text_field.dart';
import '../../core/widgets/back_icon_button.dart';
import '../../core/widgets/primary_button.dart';
import '../../core/widgets/quantity_stepper.dart';
import '../../core/widgets/table_pill.dart';

/// Covers C4 · Cart AND State · Item sold out in cart (5:463).
class CartScreen extends StatefulWidget {
  const CartScreen({super.key});

  @override
  State<CartScreen> createState() => _CartScreenState();
}

class _CartScreenState extends State<CartScreen> {
  late final TextEditingController _noteController;

  @override
  void initState() {
    super.initState();
    _noteController = TextEditingController();
  }

  @override
  void dispose() {
    _noteController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final app = AppScope.of(context);
    final soldOutItemName = app.soldOutRemovedItemName;
    final hasSoldOutBanner = soldOutItemName != null;
    final account = app.account;
    final activeItems = app.activeCartItems;

    return Scaffold(
      backgroundColor: AppColors.canvas,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(24, 16, 24, 24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Top bar
              Row(
                children: [
                  BackIconButton(onPressed: () => context.pop()),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      'Your order',
                      style: AppTypography.heading(22),
                    ),
                  ),
                  TablePill(tableNumber: app.currentTable.number),
                ],
              ),
              const SizedBox(height: 16),
              Expanded(
                child: app.cartItems.isEmpty
                    ? Center(
                        child: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Text(
                              'Your cart is empty',
                              style: AppTypography.heading(20),
                            ),
                            const SizedBox(height: 6),
                            Text(
                              'Add food or drinks from the menu to get started.',
                              style: AppTypography.body(14, color: AppColors.muted),
                            ),
                          ],
                        ),
                      )
                    : SingleChildScrollView(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: [
                            // Optional Sold-out Warning Banner (Screen 10: State · Item sold out in cart)
                            if (hasSoldOutBanner) ...[
                              Container(
                                padding: const EdgeInsets.all(16),
                                decoration: BoxDecoration(
                                  color: AppColors.amberSoft,
                                  borderRadius: BorderRadius.circular(16),
                                ),
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      '$soldOutItemName just sold out',
                                      style: AppTypography.body(
                                        15,
                                        weight: FontWeight.w700,
                                        color: AppColors.amber,
                                      ),
                                    ),
                                    const SizedBox(height: 6),
                                    Text(
                                      'We removed it from your order. You were not charged for it.',
                                      style: AppTypography.body(
                                        13,
                                        color: AppColors.ink,
                                        height: 1.4,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              const SizedBox(height: 14),
                            ],

                            // Items card
                            Container(
                              padding: const EdgeInsets.all(16),
                              decoration: BoxDecoration(
                                color: AppColors.surface,
                                borderRadius: BorderRadius.circular(16),
                                border: Border.all(color: AppColors.border),
                              ),
                              child: Column(
                                children: [
                                  for (var i = 0; i < app.cartItems.length; i++) ...[
                                    if (app.cartItems[i].removedBecauseSoldOut)
                                      Opacity(
                                        opacity: 0.55,
                                        child: Row(
                                          children: [
                                            Expanded(
                                              child: Text(
                                                '${app.cartItems[i].quantity}× ${app.cartItems[i].menuItem.name}',
                                                style: AppTypography.body(
                                                  14,
                                                  color: AppColors.muted,
                                                  decoration: TextDecoration.lineThrough,
                                                ),
                                              ),
                                            ),
                                            Text(
                                              formatNaira(app.cartItems[i].lineTotal),
                                              style: AppTypography.mono(
                                                14,
                                                weight: FontWeight.w500,
                                                color: AppColors.muted,
                                                decoration: TextDecoration.lineThrough,
                                              ),
                                            ),
                                          ],
                                        ),
                                      )
                                    else if (hasSoldOutBanner)
                                      Row(
                                        children: [
                                          Expanded(
                                            child: Text(
                                              '${app.cartItems[i].quantity}× ${app.cartItems[i].menuItem.name}',
                                              style: AppTypography.body(14, color: AppColors.ink),
                                            ),
                                          ),
                                          Text(
                                            formatNaira(app.cartItems[i].lineTotal),
                                            style: AppTypography.mono(
                                              14,
                                              weight: FontWeight.w500,
                                              color: AppColors.ink,
                                            ),
                                          ),
                                        ],
                                      )
                                    else
                                      Row(
                                        children: [
                                          QuantityStepper(
                                            quantity: app.cartItems[i].quantity,
                                            onDecrement: () => app.updateCartItemQuantity(
                                              app.cartItems[i].id,
                                              -1,
                                            ),
                                            onIncrement: () => app.updateCartItemQuantity(
                                              app.cartItems[i].id,
                                              1,
                                            ),
                                          ),
                                          const SizedBox(width: 12),
                                          Expanded(
                                            child: Text(
                                              app.cartItems[i].menuItem.name,
                                              style: AppTypography.body(
                                                14.5,
                                                weight: FontWeight.w500,
                                                color: AppColors.ink,
                                              ),
                                            ),
                                          ),
                                          const SizedBox(width: 8),
                                          Text(
                                            formatNaira(app.cartItems[i].lineTotal),
                                            style: AppTypography.mono(
                                              14,
                                              weight: FontWeight.w500,
                                              color: AppColors.ink,
                                            ),
                                          ),
                                        ],
                                      ),
                                    if (i < app.cartItems.length - 1)
                                      const SizedBox(height: 14),
                                  ],
                                ],
                              ),
                            ),

                            if (!hasSoldOutBanner) ...[
                              const SizedBox(height: 14),
                              AppTextField(
                                label: 'Note for the kitchen',
                                hintText: 'e.g. no pepper on the suya',
                                controller: _noteController,
                                onChanged: app.setOrderNote,
                              ),
                              const SizedBox(height: 14),
                              // Ordering as card
                              Container(
                                padding: const EdgeInsets.all(16),
                                decoration: BoxDecoration(
                                  color: AppColors.surface,
                                  borderRadius: BorderRadius.circular(16),
                                  border: Border.all(color: AppColors.border),
                                ),
                                child: Row(
                                  children: [
                                    AccountAvatar(initials: account?.initials ?? 'AN'),
                                    const SizedBox(width: 12),
                                    Expanded(
                                      child: Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            'Ordering as ${account?.fullName ?? 'Adaeze Nwosu'}',
                                            style: AppTypography.body(
                                              15,
                                              weight: FontWeight.w700,
                                              color: AppColors.ink,
                                            ),
                                          ),
                                          const SizedBox(height: 2),
                                          Text(
                                            'Account ${account?.accountNumber ?? 'SP-204817'} · receipt to ${account?.whatsappMasked ?? 'WhatsApp ••• 4417'}',
                                            style: AppTypography.body(
                                              13,
                                              color: AppColors.muted,
                                              height: 1.35,
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              const SizedBox(height: 14),
                              // Price summary card
                              Container(
                                padding: const EdgeInsets.all(16),
                                decoration: BoxDecoration(
                                  color: AppColors.surface,
                                  borderRadius: BorderRadius.circular(16),
                                  border: Border.all(color: AppColors.border),
                                ),
                                child: Column(
                                  children: [
                                    _SummaryRow(
                                      label: 'Subtotal',
                                      value: formatNaira(app.cartSubtotal),
                                    ),
                                    const SizedBox(height: 10),
                                    _SummaryRow(
                                      label: 'Service charge (5%)',
                                      value: formatNaira(app.serviceCharge),
                                    ),
                                    const Padding(
                                      padding: EdgeInsets.symmetric(vertical: 12),
                                      child: Divider(height: 1),
                                    ),
                                    Row(
                                      children: [
                                        Expanded(
                                          child: Text(
                                            'Total',
                                            style: AppTypography.body(
                                              16,
                                              weight: FontWeight.w700,
                                              color: AppColors.ink,
                                            ),
                                          ),
                                        ),
                                        const SizedBox(width: 8),
                                        Text(
                                          formatNaira(app.cartTotal),
                                          style: AppTypography.mono(
                                            16,
                                            weight: FontWeight.w700,
                                            color: AppColors.ink,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ],
                                ),
                              ),
                            ],
                          ],
                        ),
                      ),
              ),
              const SizedBox(height: 16),
              PrimaryButton(
                label: hasSoldOutBanner
                    ? 'Continue to payment · ${formatNaira(app.cartTotal)}'
                    : 'Continue to payment',
                onPressed: activeItems.isEmpty
                    ? null
                    : () {
                        if (hasSoldOutBanner) {
                          app.clearSoldOutNotice();
                        }
                        context.push('/payment');
                      },
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _SummaryRow extends StatelessWidget {
  const _SummaryRow({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Expanded(
          child: Text(label, style: AppTypography.body(14, color: AppColors.muted)),
        ),
        const SizedBox(width: 8),
        Text(
          value,
          style: AppTypography.mono(14, weight: FontWeight.w500, color: AppColors.ink),
        ),
      ],
    );
  }
}
