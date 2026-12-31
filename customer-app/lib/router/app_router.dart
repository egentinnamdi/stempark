import 'package:go_router/go_router.dart';
import '../data/repositories/app_state_controller.dart';
import '../domain/models/table_info.dart';
import '../ui/features/account/my_account_screen.dart';
import '../ui/features/auth/account_ready_screen.dart';
import '../ui/features/auth/create_account_screen.dart';
import '../ui/features/auth/otp_verify_screen.dart';
import '../ui/features/auth/phone_login_screen.dart';
import '../ui/features/cart/cart_screen.dart';
import '../ui/features/landing/table_code_screen.dart';
import '../ui/features/landing/table_landing_screen.dart';
import '../ui/features/menu/menu_screen.dart';
import '../ui/features/orders/delivered_receipt_screen.dart';
import '../ui/features/orders/live_tracking_screen.dart';
import '../ui/features/payment/bank_transfer_screen.dart';
import '../ui/features/payment/payment_failed_screen.dart';
import '../ui/features/payment/payment_screen.dart';
import '../ui/features/states/invalid_qr_screen.dart';
import '../ui/features/states/kitchen_closed_screen.dart';
import '../ui/features/states/table_closed_screen.dart';

GoRouter createAppRouter(AppStateController controller) {
  return GoRouter(
    initialLocation: '/',
    routes: [
      GoRoute(
        path: '/',
        builder: (context, state) => const TableLandingScreen(),
      ),
      // Deep link for table QR codes e.g. /t/4F2K
      GoRoute(
        path: '/t/:code',
        redirect: (context, state) {
          final code = state.pathParameters['code'] ?? '';
          final table = controller.lookupTableCode(code);
          if (table == null || table.status == TableStatus.invalid) {
            return '/states/invalid-qr';
          }
          controller.selectTable(table);
          if (table.status == TableStatus.closed) {
            return '/states/table-closed';
          }
          return '/';
        },
      ),
      GoRoute(
        path: '/table-code',
        builder: (context, state) => const TableCodeScreen(),
      ),
      GoRoute(
        path: '/login',
        builder: (context, state) => const PhoneLoginScreen(),
      ),
      GoRoute(
        path: '/login/otp',
        builder: (context, state) => const OtpVerifyScreen(),
      ),
      GoRoute(
        path: '/login/create-account',
        builder: (context, state) => const CreateAccountScreen(),
      ),
      GoRoute(
        path: '/login/ready',
        builder: (context, state) => const AccountReadyScreen(),
      ),
      GoRoute(
        path: '/menu',
        builder: (context, state) => const MenuScreen(),
      ),
      GoRoute(
        path: '/cart',
        builder: (context, state) => const CartScreen(),
      ),
      GoRoute(
        path: '/payment',
        builder: (context, state) => const PaymentScreen(),
      ),
      GoRoute(
        path: '/payment/bank-transfer',
        builder: (context, state) => const BankTransferScreen(),
      ),
      GoRoute(
        path: '/payment/failed',
        builder: (context, state) => const PaymentFailedScreen(),
      ),
      GoRoute(
        path: '/order/tracking',
        builder: (context, state) => const LiveTrackingScreen(),
      ),
      GoRoute(
        path: '/order/delivered',
        builder: (context, state) => const DeliveredReceiptScreen(),
      ),
      GoRoute(
        path: '/account',
        builder: (context, state) => const MyAccountScreen(),
      ),
      GoRoute(
        path: '/states/kitchen-closed',
        builder: (context, state) => const KitchenClosedScreen(),
      ),
      GoRoute(
        path: '/states/invalid-qr',
        builder: (context, state) => const InvalidQrScreen(),
      ),
      GoRoute(
        path: '/states/table-closed',
        builder: (context, state) => const TableClosedScreen(),
      ),
    ],
  );
}
