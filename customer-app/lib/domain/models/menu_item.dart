import 'package:flutter/material.dart';

enum MenuCategory {
  all('All'),
  mains('Mains'),
  grills('Grills'),
  soups('Soups'),
  smallChops('Small chops'),
  drinks('Drinks');

  const MenuCategory(this.label);
  final String label;
}

enum SpiceLevel {
  mild('Mild'),
  medium('Medium'),
  hot('Hot');

  const SpiceLevel(this.label);
  final String label;
}

class ExtraOption {
  const ExtraOption({
    required this.id,
    required this.label,
    required this.price,
  });

  final String id;
  final String label;
  final int price;
}

class MenuItem {
  const MenuItem({
    required this.id,
    required this.name,
    required this.shortDescription,
    required this.fullDescription,
    required this.price,
    required this.category,
    required this.photoTint,
    this.isSoldOut = false,
    this.hasSpiceChoice = true,
    this.extraOption,
  });

  final String id;
  final String name;
  final String shortDescription;
  final String fullDescription;
  final int price;
  final MenuCategory category;
  final Color photoTint;
  final bool isSoldOut;
  final bool hasSpiceChoice;
  final ExtraOption? extraOption;
}
