import 'package:flutter/material.dart';
import 'package:flutter_svg/flutter_svg.dart';

class StemLogoMark extends StatelessWidget {
  const StemLogoMark({
    super.key,
    this.width = 38,
    this.height = 34,
  });

  final double width;
  final double height;

  @override
  Widget build(BuildContext context) {
    return SvgPicture.asset(
      'assets/images/logo_mark.svg',
      width: width,
      height: height,
      fit: BoxFit.contain,
    );
  }
}
