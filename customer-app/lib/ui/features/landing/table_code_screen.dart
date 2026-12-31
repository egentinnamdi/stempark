import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import '../../../domain/models/table_info.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_typography.dart';
import '../../core/widgets/app_scope.dart';
import '../../core/widgets/back_icon_button.dart';
import '../../core/widgets/primary_button.dart';

/// C0e · Type the table code (QR won't scan)
class TableCodeScreen extends StatefulWidget {
  const TableCodeScreen({super.key});

  @override
  State<TableCodeScreen> createState() => _TableCodeScreenState();
}

class _TableCodeScreenState extends State<TableCodeScreen> {
  final List<TextEditingController> _controllers = [
    TextEditingController(text: '4'),
    TextEditingController(text: 'F'),
    TextEditingController(text: '2'),
    TextEditingController(text: 'K'),
  ];
  final List<FocusNode> _focusNodes = List.generate(4, (_) => FocusNode());

  String get _enteredCode =>
      _controllers.map((c) => c.text.trim().toUpperCase()).join();

  @override
  void dispose() {
    for (final c in _controllers) {
      c.dispose();
    }
    for (final f in _focusNodes) {
      f.dispose();
    }
    super.dispose();
  }

  void _onBoxChanged(int index, String value) {
    final upper = value.toUpperCase();
    if (upper != value) {
      _controllers[index].value = TextEditingValue(
        text: upper,
        selection: TextSelection.collapsed(offset: upper.length),
      );
    }
    if (upper.isNotEmpty && index < 3) {
      _focusNodes[index + 1].requestFocus();
    }
    setState(() {});
  }

  void _submit(TableInfo? matched) {
    final app = AppScope.of(context);
    if (matched == null) {
      context.push('/states/invalid-qr');
      return;
    }
    if (matched.status == TableStatus.invalid) {
      context.push('/states/invalid-qr');
      return;
    }
    if (matched.status == TableStatus.closed) {
      app.selectTable(matched);
      context.push('/states/table-closed');
      return;
    }
    app.selectTable(matched);
    context.go('/');
  }

  @override
  Widget build(BuildContext context) {
    final app = AppScope.of(context);
    final code = _enteredCode;
    final matched = code.length == 4 ? app.lookupTableCode(code) : null;
    final isValidOpen = matched != null && matched.status == TableStatus.open;

    return Scaffold(
      backgroundColor: AppColors.canvas,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.fromLTRB(24, 16, 24, 24),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              // Top bar
              Align(
                alignment: Alignment.centerLeft,
                child: BackIconButton(
                  icon: Icons.arrow_back_rounded,
                  onPressed: () {
                    if (context.canPop()) {
                      context.pop();
                    } else {
                      context.go('/');
                    }
                  },
                ),
              ),
              const SizedBox(height: 16),
              Expanded(
                child: SingleChildScrollView(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        'Type the table code',
                        style: AppTypography.heading(30, height: 1.15),
                      ),
                      const SizedBox(height: 8),
                      Text(
                        'It’s printed in yellow under the QR on your table plate.',
                        style: AppTypography.body(15, color: AppColors.muted, height: 1.45),
                      ),
                      const SizedBox(height: 20),
                      // 4 Code Boxes
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: List.generate(4, (i) {
                          final hasChar = _controllers[i].text.isNotEmpty;
                          return SizedBox(
                            width: 72,
                            height: 76,
                            child: TextField(
                              controller: _controllers[i],
                              focusNode: _focusNodes[i],
                              textAlign: TextAlign.center,
                              maxLength: 1,
                              textCapitalization: TextCapitalization.characters,
                              inputFormatters: [
                                FilteringTextInputFormatter.allow(RegExp(r'[A-Za-z0-9]')),
                              ],
                              style: AppTypography.mono(
                                30,
                                weight: FontWeight.w700,
                                color: AppColors.ink,
                              ),
                              decoration: InputDecoration(
                                counterText: '',
                                contentPadding: EdgeInsets.zero,
                                filled: true,
                                fillColor: AppColors.surface,
                                enabledBorder: OutlineInputBorder(
                                  borderRadius: BorderRadius.circular(14),
                                  borderSide: BorderSide(
                                    color: hasChar ? AppColors.green : AppColors.border,
                                    width: hasChar ? 1.8 : 1,
                                  ),
                                ),
                                focusedBorder: OutlineInputBorder(
                                  borderRadius: BorderRadius.circular(14),
                                  borderSide: const BorderSide(
                                    color: AppColors.green,
                                    width: 2,
                                  ),
                                ),
                              ),
                              onChanged: (v) => _onBoxChanged(i, v),
                            ),
                          );
                        }),
                      ),
                      const SizedBox(height: 16),
                      // Match feedback pill
                      if (code.length == 4)
                        Container(
                          width: double.infinity,
                          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 14),
                          decoration: BoxDecoration(
                            color: isValidOpen
                                ? AppColors.greenSoft
                                : (matched?.status == TableStatus.closed
                                    ? AppColors.amberSoft
                                    : AppColors.redSoft),
                            borderRadius: BorderRadius.circular(14),
                          ),
                          child: Row(
                            children: [
                              Text(
                                isValidOpen ? '✓' : '!',
                                style: AppTypography.body(
                                  18,
                                  weight: FontWeight.w700,
                                  color: isValidOpen
                                      ? AppColors.green
                                      : (matched?.status == TableStatus.closed
                                          ? AppColors.amber
                                          : AppColors.red),
                                ),
                              ),
                              const SizedBox(width: 10),
                              Expanded(
                                child: Text(
                                  isValidOpen
                                      ? 'Code $code belongs to Table ${matched.number}'
                                      : (matched?.status == TableStatus.closed
                                          ? 'Table ${matched!.number} is closed right now'
                                          : 'Code $code is not active — check your table plate'),
                                  style: AppTypography.body(
                                    14,
                                    weight: FontWeight.w700,
                                    color: isValidOpen
                                        ? AppColors.green
                                        : (matched?.status == TableStatus.closed
                                            ? AppColors.amber
                                            : AppColors.red),
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      const SizedBox(height: 16),
                      // Where to find it card
                      Container(
                        padding: const EdgeInsets.all(14),
                        decoration: BoxDecoration(
                          color: AppColors.surface,
                          borderRadius: BorderRadius.circular(18),
                          border: Border.all(color: AppColors.border),
                        ),
                        child: Row(
                          children: [
                            // Mini dark table plate graphic
                            Container(
                              width: 92,
                              padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 6),
                              decoration: BoxDecoration(
                                color: AppColors.navy,
                                borderRadius: BorderRadius.circular(10),
                              ),
                              child: Column(
                                children: [
                                  Text(
                                    'TABLE 07',
                                    style: AppTypography.mono(
                                      9,
                                      weight: FontWeight.w700,
                                      color: Colors.white,
                                      letterSpacing: 0.6,
                                    ),
                                  ),
                                  const SizedBox(height: 5),
                                  Container(
                                    width: 44,
                                    height: 44,
                                    decoration: BoxDecoration(
                                      color: Colors.white,
                                      borderRadius: BorderRadius.circular(6),
                                    ),
                                  ),
                                  const SizedBox(height: 5),
                                  Text(
                                    'Type code 4F2K',
                                    style: AppTypography.mono(
                                      7.5,
                                      weight: FontWeight.w700,
                                      color: AppColors.gold,
                                    ),
                                  ),
                                ],
                              ),
                            ),
                            const SizedBox(width: 14),
                            Expanded(
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    'Look under the QR',
                                    style: AppTypography.body(
                                      14,
                                      weight: FontWeight.w700,
                                      color: AppColors.ink,
                                    ),
                                  ),
                                  const SizedBox(height: 4),
                                  Text(
                                    '4 letters and numbers. Each table has its own code, so only your table works.',
                                    style: AppTypography.body(
                                      13,
                                      color: AppColors.muted,
                                      height: 1.4,
                                    ),
                                  ),
                                ],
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
                label: isValidOpen
                    ? 'Go to Table ${matched.number}'
                    : 'Continue',
                onPressed: code.length == 4 ? () => _submit(matched) : null,
              ),
            ],
          ),
        ),
      ),
    );
  }
}
