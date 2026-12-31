import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'data/repositories/app_state_controller.dart';
import 'data/repositories/mock_stempark_repository.dart';
import 'router/app_router.dart';
import 'ui/core/theme/app_theme.dart';
import 'ui/core/widgets/app_scope.dart';

class StemParkCustomerApp extends StatefulWidget {
  const StemParkCustomerApp({super.key});

  @override
  State<StemParkCustomerApp> createState() => _StemParkCustomerAppState();
}

class _StemParkCustomerAppState extends State<StemParkCustomerApp> {
  late final AppStateController _controller;
  late final GoRouter _router;

  @override
  void initState() {
    super.initState();
    _controller = AppStateController(repository: StemParkRepository());
    _router = createAppRouter(_controller);
  }

  @override
  void dispose() {
    _router.dispose();
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AppScope(
      controller: _controller,
      child: MaterialApp.router(
        title: 'STEM PARK',
        debugShowCheckedModeBanner: false,
        theme: AppTheme.light,
        routerConfig: _router,
      ),
    );
  }
}
