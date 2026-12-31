import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../domain/models/menu_item.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_typography.dart';
import '../../core/widgets/account_avatar.dart';
import '../../core/widgets/app_scope.dart';
import '../../core/widgets/primary_button.dart';
import '../../core/widgets/table_pill.dart';
import 'item_detail_sheet.dart';

/// C2 · Menu
class MenuScreen extends StatelessWidget {
  const MenuScreen({super.key});

  void _openItemDetail(BuildContext context, MenuItem item) {
    if (item.isSoldOut) return;
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      barrierColor: AppColors.navy.withValues(alpha: 0.78),
      builder: (_) => ItemDetailSheet(item: item),
    );
  }

  @override
  Widget build(BuildContext context) {
    final app = AppScope.of(context);
    final items = app.filteredMenuItems;
    final initials = app.account?.initials ?? 'AN';

    return Scaffold(
      backgroundColor: AppColors.canvas,
      body: SafeArea(
        bottom: false,
        child: Column(
          children: [
            Expanded(
              child: Padding(
                padding: const EdgeInsets.fromLTRB(24, 14, 24, 0),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    // Header Row
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.center,
                      children: [
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(
                                'Menu',
                                style: AppTypography.heading(28, height: 1.1),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                'Outdoor Restaurant · open till 11 pm',
                                style: AppTypography.body(13, color: AppColors.muted),
                              ),
                            ],
                          ),
                        ),
                        TablePill(
                          tableNumber: app.currentTable.number,
                          onTap: () => context.push('/table-code'),
                        ),
                        const SizedBox(width: 8),
                        AccountAvatar(
                          initials: initials,
                          onTap: () {
                            if (!app.isLoggedIn) {
                              app.signInDemoReturningUser();
                            }
                            context.push('/account');
                          },
                        ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    // Search bar
                    SizedBox(
                      height: 44,
                      child: TextField(
                        onChanged: app.setSearchQuery,
                        style: AppTypography.body(14, color: AppColors.ink),
                        decoration: InputDecoration(
                          hintText: 'Search jollof, suya, chapman…',
                          hintStyle: AppTypography.body(14, color: AppColors.muted),
                          prefixIcon: const Icon(
                            Icons.search_rounded,
                            size: 20,
                            color: AppColors.muted,
                          ),
                          filled: true,
                          fillColor: AppColors.surface,
                          contentPadding: const EdgeInsets.symmetric(vertical: 10),
                          enabledBorder: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(14),
                            borderSide: const BorderSide(color: AppColors.border),
                          ),
                          focusedBorder: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(14),
                            borderSide: const BorderSide(color: AppColors.green, width: 1.5),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 14),
                    // Category chips
                    SizedBox(
                      height: 36,
                      child: ListView.separated(
                        scrollDirection: Axis.horizontal,
                        itemCount: MenuCategory.values.length,
                        separatorBuilder: (_, _) => const SizedBox(width: 8),
                        itemBuilder: (context, index) {
                          final cat = MenuCategory.values[index];
                          final selected = app.selectedCategory == cat;
                          return GestureDetector(
                            onTap: () => app.setCategory(cat),
                            child: AnimatedContainer(
                              duration: const Duration(milliseconds: 150),
                              padding: const EdgeInsets.symmetric(horizontal: 16),
                              alignment: Alignment.center,
                              decoration: BoxDecoration(
                                color: selected ? AppColors.green : AppColors.surface,
                                borderRadius: BorderRadius.circular(999),
                                border: selected
                                    ? null
                                    : Border.all(color: AppColors.border),
                              ),
                              child: Text(
                                cat.label,
                                style: AppTypography.body(
                                  13.5,
                                  weight: selected ? FontWeight.w700 : FontWeight.w500,
                                  color: selected ? Colors.white : AppColors.ink,
                                ),
                              ),
                            ),
                          );
                        },
                      ),
                    ),
                    const SizedBox(height: 14),
                    // Menu items list
                    Expanded(
                      child: items.isEmpty
                          ? Center(
                              child: Text(
                                'No dishes match your search.',
                                style: AppTypography.body(14, color: AppColors.muted),
                              ),
                            )
                          : ListView.separated(
                              padding: const EdgeInsets.only(bottom: 20),
                              itemCount: items.length,
                              separatorBuilder: (_, _) => const SizedBox(height: 10),
                              itemBuilder: (context, index) {
                                final item = items[index];
                                final qty = app.quantityForMenuItem(item.id);
                                return _MenuItemCard(
                                  item: item,
                                  quantityInCart: qty,
                                  onTapCard: () => _openItemDetail(context, item),
                                  onTapAdd: () => app.quickAddMenuItem(item),
                                );
                              },
                            ),
                    ),
                  ],
                ),
              ),
            ),
            // Sticky bottom Cart bar
            if (app.totalCartItemCount > 0)
              Container(
                padding: EdgeInsets.fromLTRB(
                  24,
                  14,
                  24,
                  16 + MediaQuery.of(context).padding.bottom,
                ),
                decoration: const BoxDecoration(
                  color: AppColors.surface,
                  border: Border(
                    top: BorderSide(color: AppColors.border, width: 1),
                  ),
                ),
                child: Row(
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Text(
                          '${app.totalCartItemCount} ${app.totalCartItemCount == 1 ? 'item' : 'items'}',
                          style: AppTypography.body(12.5, color: AppColors.muted),
                        ),
                        const SizedBox(height: 2),
                        Text(
                          formatNaira(app.cartSubtotal),
                          style: AppTypography.mono(
                            18,
                            weight: FontWeight.w700,
                            color: AppColors.ink,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(width: 16),
                    Expanded(
                      child: PrimaryButton(
                        label: 'View cart',
                        onPressed: () => context.push('/cart'),
                      ),
                    ),
                  ],
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class _MenuItemCard extends StatelessWidget {
  const _MenuItemCard({
    required this.item,
    required this.quantityInCart,
    required this.onTapCard,
    required this.onTapAdd,
  });

  final MenuItem item;
  final int quantityInCart;
  final VoidCallback onTapCard;
  final VoidCallback onTapAdd;

  @override
  Widget build(BuildContext context) {
    final soldOut = item.isSoldOut;

    return GestureDetector(
      onTap: soldOut ? null : onTapCard,
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: AppColors.border),
        ),
        child: Opacity(
          opacity: soldOut ? 0.48 : 1.0,
          child: Row(
            children: [
              // Photo placeholder swatch
              Container(
                width: 68,
                height: 68,
                decoration: BoxDecoration(
                  color: item.photoTint,
                  borderRadius: BorderRadius.circular(14),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      item.name,
                      style: AppTypography.body(
                        15,
                        weight: FontWeight.w700,
                        color: AppColors.ink,
                      ),
                    ),
                    const SizedBox(height: 3),
                    Text(
                      item.shortDescription,
                      style: AppTypography.body(
                        12.5,
                        color: AppColors.muted,
                        height: 1.35,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      formatNaira(item.price),
                      style: AppTypography.mono(
                        14,
                        weight: FontWeight.w700,
                        color: AppColors.ink,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 10),
              GestureDetector(
                onTap: soldOut ? null : onTapAdd,
                child: Container(
                  width: 36,
                  height: 36,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(
                    color: quantityInCart > 0 ? AppColors.greenSoft : AppColors.green,
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Text(
                    quantityInCart > 0 ? '$quantityInCart' : '+',
                    style: AppTypography.body(
                      quantityInCart > 0 ? 17 : 20,
                      weight: FontWeight.w700,
                      color: quantityInCart > 0 ? AppColors.green : Colors.white,
                      height: 1,
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
