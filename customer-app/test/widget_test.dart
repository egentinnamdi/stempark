import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:stempark_customer/app.dart';

void main() {
  setUpAll(() {
    GoogleFonts.config.allowRuntimeFetching = false;
  });

  testWidgets('Full STEM PARK customer ordering flow works end-to-end', (
    WidgetTester tester,
  ) async {
    tester.view.physicalSize = const Size(390, 844);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.resetPhysicalSize);

    await tester.pumpWidget(const StemParkCustomerApp());
    await tester.pumpAndSettle();

    // C1: Landing screen
    expect(find.text('STEM PARK'), findsOneWidget);
    expect(find.text('Table 07'), findsOneWidget);
    expect(find.text('Log in to order'), findsOneWidget);

    // Go to C0a: Phone login
    await tester.tap(find.text('Log in to order'));
    await tester.pumpAndSettle();
    expect(find.text('Send code'), findsOneWidget);

    // Go to C0b: OTP verify
    await tester.tap(find.text('Send code'));
    await tester.pumpAndSettle();
    expect(find.text('Enter the code'), findsOneWidget);

    // Go to C0c: Create account
    await tester.tap(find.text('Verify'));
    await tester.pumpAndSettle();
    expect(find.text('Create your account'), findsOneWidget);

    // Go to C0d: Account ready
    await tester.tap(find.text('Create account'));
    await tester.pumpAndSettle();
    expect(find.text('SP-204817'), findsOneWidget);
    expect(find.text('Start ordering · Table 07'), findsOneWidget);

    // Go to C2: Menu
    await tester.tap(find.text('Start ordering · Table 07'));
    await tester.pumpAndSettle();
    expect(find.text('Menu'), findsOneWidget);
    expect(find.text('View cart'), findsOneWidget);

    // Go to C4: Cart
    await tester.tap(find.text('View cart'));
    await tester.pumpAndSettle();
    expect(find.text('Your order'), findsOneWidget);
    expect(find.text('₦11,550'), findsOneWidget);

    // Go to C5: Payment
    await tester.tap(find.text('Continue to payment'));
    await tester.pumpAndSettle();
    expect(find.text('Payment comes first'), findsOneWidget);

    // Pay via Card -> C7: Live tracking
    await tester.tap(find.text('Pay ₦11,550'));
    await tester.pumpAndSettle();
    expect(find.text('Payment confirmed'), findsOneWidget);
    expect(find.text('Preparing your food'), findsOneWidget);
  });
}
