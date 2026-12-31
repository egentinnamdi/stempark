import 'package:flutter/material.dart';
import '../../../domain/models/menu_item.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_typography.dart';
import '../../core/widgets/app_scope.dart';
import '../../core/widgets/app_text_field.dart';
import '../../core/widgets/primary_button.dart';
import '../../core/widgets/quantity_stepper.dart';

/// C3 · Item detail (modal bottom sheet)
class ItemDetailSheet extends StatefulWidget {
  const ItemDetailSheet({
    super.key,
    required this.item,
  });

  final MenuItem item;

  @override
  State<ItemDetailSheet> createState() => _ItemDetailSheetState();
}

class _ItemDetailSheetState extends State<ItemDetailSheet> {
  SpiceLevel _spiceLevel = SpiceLevel.medium;
  bool _includeExtra = false;
  int _quantity = 1;
  final TextEditingController _noteController = TextEditingController();

  int get _totalPrice {
    final extra = _includeExtra && widget.item.extraOption != null
        ? widget.item.extraOption!.price
        : 0;
    return (widget.item.price + extra) * _quantity;
  }

  @override
  void dispose() {
    _noteController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final app = AppScope.of(context);
    final bottomInset = MediaQuery.of(context).viewInsets.bottom;
    final bottomPad = MediaQuery.of(context).padding.bottom;

    return Container(
      padding: EdgeInsets.fromLTRB(24, 12, 24, 20 + bottomInset + bottomPad),
      decoration: const BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      child: SingleChildScrollView(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Drag handle
            Center(
              child: Container(
                width: 40,
                height: 5,
                decoration: BoxDecoration(
                  color: AppColors.border,
                  borderRadius: BorderRadius.circular(999),
                ),
              ),
            ),
            const SizedBox(height: 16),
            // Dish photo placeholder
            Container(
              width: double.infinity,
              height: 170,
              decoration: BoxDecoration(
                color: widget.item.photoTint,
                borderRadius: BorderRadius.circular(18),
              ),
            ),
            const SizedBox(height: 16),
            // Title + Price
            Row(
              crossAxisAlignment: CrossAxisAlignment.baseline,
              textBaseline: TextBaseline.alphabetic,
              children: [
                Expanded(
                  child: Text(
                    widget.item.name,
                    style: AppTypography.heading(22, height: 1.15),
                  ),
                ),
                const SizedBox(width: 12),
                Text(
                  formatNaira(widget.item.price),
                  style: AppTypography.mono(18, weight: FontWeight.w700),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              widget.item.fullDescription,
              style: AppTypography.body(14, color: AppColors.muted, height: 1.45),
            ),
            if (widget.item.hasSpiceChoice) ...[
              const SizedBox(height: 16),
              Text(
                'Spice level',
                style: AppTypography.body(14, weight: FontWeight.w700),
              ),
              const SizedBox(height: 8),
              Row(
                children: SpiceLevel.values.map((level) {
                  final selected = _spiceLevel == level;
                  return Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: GestureDetector(
                      onTap: () => setState(() => _spiceLevel = level),
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 150),
                        height: 34,
                        padding: const EdgeInsets.symmetric(horizontal: 16),
                        alignment: Alignment.center,
                        decoration: BoxDecoration(
                          color: selected ? AppColors.green : AppColors.surface,
                          borderRadius: BorderRadius.circular(999),
                          border: selected ? null : Border.all(color: AppColors.border),
                        ),
                        child: Text(
                          level.label,
                          style: AppTypography.body(
                            13.5,
                            weight: selected ? FontWeight.w700 : FontWeight.w500,
                            color: selected ? Colors.white : AppColors.ink,
                          ),
                        ),
                      ),
                    ),
                  );
                }).toList(),
              ),
            ],
            if (widget.item.extraOption != null) ...[
              const SizedBox(height: 14),
              GestureDetector(
                onTap: () => setState(() => _includeExtra = !_includeExtra),
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 150),
                  height: 46,
                  padding: const EdgeInsets.symmetric(horizontal: 14),
                  decoration: BoxDecoration(
                    color: _includeExtra ? AppColors.greenSoft.withValues(alpha: 0.4) : AppColors.surface,
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(
                      color: _includeExtra ? AppColors.green : AppColors.border,
                      width: _includeExtra ? 1.5 : 1,
                    ),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        widget.item.extraOption!.label,
                        style: AppTypography.body(14, color: AppColors.ink),
                      ),
                      Text(
                        '+${formatNaira(widget.item.extraOption!.price)}',
                        style: AppTypography.mono(
                          14,
                          weight: FontWeight.w500,
                          color: _includeExtra ? AppColors.green : AppColors.muted,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
            const SizedBox(height: 14),
            AppTextField(
              label: 'Note for the kitchen',
              hintText: 'e.g. less oil',
              controller: _noteController,
            ),
            const SizedBox(height: 18),
            Row(
              children: [
                QuantityStepper(
                  quantity: _quantity,
                  height: 36,
                  onDecrement: () {
                    if (_quantity > 1) setState(() => _quantity--);
                  },
                  onIncrement: () => setState(() => _quantity++),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: PrimaryButton(
                    label: 'Add to order · ${formatNaira(_totalPrice)}',
                    onPressed: () {
                      app.addConfiguredCartItem(
                        item: widget.item,
                        quantity: _quantity,
                        spiceLevel: _spiceLevel,
                        includeExtra: _includeExtra,
                        note: _noteController.text,
                      );
                      Navigator.of(context).pop();
                    },
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
