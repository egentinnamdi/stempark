enum TableStatus { open, closed, invalid }

class TableInfo {
  const TableInfo({
    required this.number,
    required this.code,
    this.status = TableStatus.open,
  });

  /// Two-digit formatted number, e.g. '07'
  final String number;

  /// 4-character printed table code, e.g. '4F2K'
  final String code;

  final TableStatus status;

  String get label => 'Table $number';
}
