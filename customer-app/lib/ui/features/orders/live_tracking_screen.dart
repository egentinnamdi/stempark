import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../domain/models/order.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_typography.dart';
import '../../core/widgets/app_scope.dart';
import '../../core/widgets/primary_button.dart';

/// C7 · Paid -> live tracking
class LiveTrackingScreen extends StatelessWidget {
  const LiveTrackingScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final app = AppScope.of(context);
    final order = app.activeOrder ?? app.lastCompletedOrder;
    if (order == null) {
      return Scaffold(
        backgroundColor: AppColors.canvas,
        body: Center(
          child: PrimaryButton(
            label: 'Back to menu',
            onPressed: () => context.go('/menu'),
          ),
        ),
      );
    }

    final stage = order.stage;
    final headline = switch (stage) {
      OrderStage.paid => 'Order received',
      OrderStage.preparing => 'Preparing your food',
      OrderStage.onItsWay => 'On its way to you',
      OrderStage.delivered => 'Delivered to Table ${order.tableNumber}',
    };

    return Scaffold(
      backgroundColor: AppColors.canvas,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(24, 18, 24, 20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Expanded(
                child: SingleChildScrollView(
                  child: Column(
                    children: [
                      // Confirmation check header
                      Container(
                        width: 60,
                        height: 60,
                        decoration: const BoxDecoration(
                          color: AppColors.green,
                          shape: BoxShape.circle,
                        ),
                        child: const Icon(
                          Icons.check_rounded,
                          size: 32,
                          color: Colors.white,
                        ),
                      ),
                      const SizedBox(height: 12),
                      Text(
                        'Payment confirmed',
                        style: AppTypography.heading(24),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        'Order #${order.orderNumber} · Table ${order.tableNumber} · ${order.accountNumber}',
                        style: AppTypography.mono(
                          13.5,
                          weight: FontWeight.w500,
                          color: AppColors.muted,
                        ),
                        textAlign: TextAlign.center,
                      ),
                      const SizedBox(height: 18),

                      // Order status timeline card (tapping simulates next live status)
                      GestureDetector(
                        onTap: () {
                          app.advanceActiveOrderStage();
                          if (app.activeOrder?.stage == OrderStage.delivered) {
                            context.go('/order/delivered');
                          }
                        },
                        child: Container(
                          width: double.infinity,
                          padding: const EdgeInsets.all(18),
                          decoration: BoxDecoration(
                            color: AppColors.surface,
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(color: AppColors.border),
                          ),
                          child: Column(
                            children: [
                              Row(
                                children: [
                                  Expanded(
                                    child: Text(
                                      headline,
                                      style: AppTypography.body(
                                        16,
                                        weight: FontWeight.w700,
                                        color: AppColors.ink,
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 8),
                                  Container(
                                    padding: const EdgeInsets.symmetric(
                                      horizontal: 10,
                                      vertical: 4,
                                    ),
                                    decoration: BoxDecoration(
                                      color: AppColors.amberSoft,
                                      borderRadius: BorderRadius.circular(999),
                                    ),
                                    child: Text(
                                      order.etaLabel,
                                      style: AppTypography.body(
                                        12,
                                        weight: FontWeight.w700,
                                        color: AppColors.amber,
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                              const SizedBox(height: 16),
                              _TimelineStep(
                                title: 'Paid',
                                subtitle: order.paidAtLabel,
                                state: _StepState.done,
                              ),
                              const SizedBox(height: 14),
                              _TimelineStep(
                                title: 'Preparing',
                                subtitle: order.kitchenStartedLabel,
                                state: stage == OrderStage.preparing
                                    ? _StepState.active
                                    : (stage.index > OrderStage.preparing.index
                                        ? _StepState.done
                                        : _StepState.pending),
                              ),
                              const SizedBox(height: 14),
                              _TimelineStep(
                                title: 'On its way',
                                subtitle: 'A runner brings it to Table ${order.tableNumber}',
                                state: stage == OrderStage.onItsWay
                                    ? _StepState.active
                                    : (stage.index > OrderStage.onItsWay.index
                                        ? _StepState.done
                                        : _StepState.pending),
                              ),
                              const SizedBox(height: 14),
                              _TimelineStep(
                                title: 'Delivered',
                                subtitle: 'Confirm when it arrives',
                                state: stage == OrderStage.delivered
                                    ? _StepState.done
                                    : _StepState.pending,
                              ),
                            ],
                          ),
                        ),
                      ),
                      const SizedBox(height: 14),

                      // Order items card
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: AppColors.surface,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: AppColors.border),
                        ),
                        child: Column(
                          children: [
                            for (var i = 0; i < order.items.length; i++) ...[
                              Row(
                                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                children: [
                                  Expanded(
                                    child: Text(
                                      '${order.items[i].quantity}× ${order.items[i].name}',
                                      style: AppTypography.body(13.5, color: AppColors.ink),
                                    ),
                                  ),
                                  Text(
                                    formatNaira(order.items[i].lineTotal),
                                    style: AppTypography.mono(
                                      13.5,
                                      weight: FontWeight.w500,
                                      color: AppColors.ink,
                                    ),
                                  ),
                                ],
                              ),
                              if (i < order.items.length - 1) const SizedBox(height: 8),
                            ],
                            const Padding(
                              padding: EdgeInsets.symmetric(vertical: 10),
                              child: Divider(height: 1),
                            ),
                            Row(
                              children: [
                                Expanded(
                                  child: Text(
                                    'Paid',
                                    style: AppTypography.body(
                                      14,
                                      weight: FontWeight.w700,
                                      color: AppColors.ink,
                                    ),
                                  ),
                                ),
                                const SizedBox(width: 8),
                                Text(
                                  formatNaira(order.total),
                                  style: AppTypography.mono(
                                    14,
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
                  ),
                ),
              ),
              const SizedBox(height: 14),
              SecondaryButton(
                label: 'Order something else',
                onPressed: () => context.go('/menu'),
              ),
              const SizedBox(height: 12),
              GestureDetector(
                onTap: () {
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(
                      content: Text(
                        'Staff notified — someone is heading to Table ${order.tableNumber}.',
                      ),
                    ),
                  );
                },
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Icon(
                      Icons.notifications_none_rounded,
                      size: 16,
                      color: AppColors.muted,
                    ),
                    const SizedBox(width: 6),
                    Flexible(
                      child: Text(
                        'Need help? Tap to call a staff member to Table ${order.tableNumber}',
                        style: AppTypography.body(12.5, color: AppColors.muted),
                        textAlign: TextAlign.center,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

enum _StepState { done, active, pending }

class _TimelineStep extends StatelessWidget {
  const _TimelineStep({
    required this.title,
    required this.subtitle,
    required this.state,
  });

  final String title;
  final String subtitle;
  final _StepState state;

  @override
  Widget build(BuildContext context) {
    Widget badge;
    switch (state) {
      case _StepState.done:
        badge = Container(
          width: 28,
          height: 28,
          decoration: const BoxDecoration(
            color: AppColors.green,
            shape: BoxShape.circle,
          ),
          child: const Icon(Icons.check_rounded, size: 16, color: Colors.white),
        );
      case _StepState.active:
        badge = Container(
          width: 28,
          height: 28,
          decoration: const BoxDecoration(
            color: AppColors.amber,
            shape: BoxShape.circle,
          ),
          child: const Icon(Icons.access_time_rounded, size: 16, color: Colors.white),
        );
      case _StepState.pending:
        badge = Container(
          width: 28,
          height: 28,
          decoration: BoxDecoration(
            color: AppColors.canvas,
            shape: BoxShape.circle,
            border: Border.all(color: AppColors.border),
          ),
        );
    }

    return Row(
      children: [
        badge,
        const SizedBox(width: 12),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                title,
                style: AppTypography.body(
                  14.5,
                  weight: FontWeight.w700,
                  color: state == _StepState.pending ? AppColors.muted : AppColors.ink,
                ),
              ),
              Text(
                subtitle,
                style: AppTypography.body(12.5, color: AppColors.muted),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
