import 'package:flutter/material.dart';

/// Exact STEM PARK color tokens extracted from Figma (01 Foundations & 03 Customer app).
abstract final class AppColors {
  // Surfaces & neutrals
  static const Color canvas = Color(0xFFF7F6F3);
  static const Color surface = Color(0xFFFFFFFF);
  static const Color border = Color(0xFFE2E4E8);
  static const Color divider = Color(0xFFE9ECF2);

  // Dark / ink
  static const Color navy = Color(0xFF1E2430);
  static const Color ink = Color(0xFF2A303C);
  static const Color slate = Color(0xFF2F3847);
  static const Color muted = Color(0xFF636B78);
  static const Color lightMuted = Color(0xFFA3ABB8);

  // Primary brand green
  static const Color green = Color(0xFF1F9D55);
  static const Color greenDark = Color(0xFF188346);
  static const Color greenBright = Color(0xFF4CC384);
  static const Color greenSoft = Color(0xFFE3F4EA);

  // Semantic states
  static const Color amber = Color(0xFFD97706);
  static const Color amberSoft = Color(0xFFFDF0DC);
  static const Color gold = Color(0xFFF5B54A);

  static const Color red = Color(0xFFDC2626);
  static const Color redSoft = Color(0xFFFCE4E4);

  static const Color blue = Color(0xFF2563EB);
  static const Color blueSoft = Color(0xFFE3ECFD);

  // Six worlds strand colors
  static const Color strandEat = Color(0xFFEB3228);
  static const Color strandPlay = Color(0xFF31A63A);
  static const Color strandTrain = Color(0xFFFA7D19);
  static const Color strandStay = Color(0xFF1E69C6);
  static const Color strandBuild = Color(0xFF7C68C8);
  static const Color strandWonder = Color(0xFFEEC40A);

  static const List<Color> sixStrands = [
    strandEat,
    strandPlay,
    strandTrain,
    strandStay,
    strandBuild,
    strandWonder,
  ];
}
