import 'dart:math';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  runApp(const NativeGestureTestApp());
}

class NativeGestureTestApp extends StatelessWidget {
  const NativeGestureTestApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Native Gesture Test',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        colorSchemeSeed: Colors.teal,
        useMaterial3: true,
        brightness: Brightness.dark,
      ),
      home: const NativeGesturePage(),
    );
  }
}

// Gesture state
class GestureState {
  final String name;
  final String label;
  int count = 0;
  bool detected = false;

  GestureState(this.name, this.label);

  void reset() {
    count = 0;
    detected = false;
  }
}

class LogEntry {
  final String time;
  final String message;
  LogEntry(this.time, this.message);
}

class NativeGesturePage extends StatefulWidget {
  const NativeGesturePage({super.key});

  @override
  State<NativeGesturePage> createState() => _NativeGesturePageState();
}

class _NativeGesturePageState extends State<NativeGesturePage> {
  final Map<String, GestureState> gestures = {};
  final List<LogEntry> logs = [];
  final ScrollController _logScrollController = ScrollController();
  final FocusNode _kbFocus = FocusNode();
  final TextEditingController _kbController = TextEditingController();

  // Swipe tracking
  Offset? _swipeStart;
  // Multi-touch
  int _touchCount = 0;
  final Map<int, Offset> _touchPoints = {};
  // Pinch
  double? _initialPinchDistance;
  // Rotate
  double? _initialRotAngle;
  // Edge swipe
  String? _edgeSide;

  @override
  void initState() {
    super.initState();
    final defs = [
      ('tap', '싱글 탭'),
      ('doubletap', '더블 탭'),
      ('longpress', '롱프레스'),
      ('swipe', '스와이프 (상하좌우)'),
      ('pinch', '핀치 줌 인/아웃'),
      ('rotate', '두 손가락 회전'),
      ('twoscroll', '두 손가락 스크롤'),
      ('edge', '엣지 스와이프'),
      ('ptr', '풀 투 리프레시'),
      ('inertia', '관성 스크롤'),
      ('textsel', '텍스트 선택'),
      ('nested', '중첩 스크롤'),
      ('multi', '멀티터치 (3개+)'),
      ('back', '뒤로가기 제스처'),
      ('keyboard', '키보드 닫기'),
    ];
    for (final (name, label) in defs) {
      gestures[name] = GestureState(name, label);
    }

    _kbFocus.addListener(() {
      if (!_kbFocus.hasFocus) {
        _detect('keyboard', '키보드 닫기');
      }
    });
  }

  void _detect(String name, String detail) {
    setState(() {
      final g = gestures[name]!;
      g.count++;
      g.detected = true;
      final now = TimeOfDay.now();
      final t = '${now.hour.toString().padLeft(2, '0')}:${now.minute.toString().padLeft(2, '0')}';
      logs.insert(0, LogEntry(t, '$detail (${g.count})'));
      if (logs.length > 100) logs.removeLast();
    });
  }

  void _resetAll() {
    setState(() {
      for (final g in gestures.values) g.reset();
      logs.clear();
      logs.insert(0, LogEntry(_timeStr(), '초기화 완료'));
    });
  }

  String _timeStr() {
    final now = TimeOfDay.now();
    return '${now.hour.toString().padLeft(2, '0')}:${now.minute.toString().padLeft(2, '0')}';
  }

  int get _detectedCount => gestures.values.where((g) => g.detected).length;
  int get _missedCount => gestures.values.where((g) => !g.detected).length;

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    return Scaffold(
      body: SafeArea(
        child: Column(
          children: [
            // Dashboard
            _buildDashboard(cs),
            // Panels
            Expanded(
              child: ListView(
                padding: const EdgeInsets.symmetric(horizontal: 12),
                children: [
                  _sectionTitle('기본 제스처'),
                  _tapPanel(cs),
                  _doubleTapPanel(cs),
                  _longPressPanel(cs),
                  _sectionTitle('스와이프'),
                  _swipePanel(cs),
                  _sectionTitle('핀치 & 회전'),
                  _pinchPanel(cs),
                  _rotatePanel(cs),
                  _twoFingerScrollPanel(cs),
                  _sectionTitle('고급 제스처'),
                  _edgeSwipePanel(cs),
                  _pullToRefreshPanel(cs),
                  _inertiaScrollPanel(cs),
                  _sectionTitle('텍스트 & 스크롤'),
                  _textSelectionPanel(cs),
                  _nestedScrollPanel(cs),
                  _sectionTitle('멀티터치 & 기타'),
                  _multiTouchPanel(cs),
                  _backGesturePanel(cs),
                  _keyboardPanel(cs),
                  const SizedBox(height: 8),
                ],
              ),
            ),
            // Log
            _buildLogSection(cs),
          ],
        ),
      ),
    );
  }

  Widget _buildDashboard(ColorScheme cs) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
      decoration: BoxDecoration(
        color: cs.surface,
        border: Border(bottom: BorderSide(color: cs.outlineVariant)),
      ),
      child: Row(
        children: [
          Text('🧪 Native Test', style: TextStyle(fontWeight: FontWeight.w700, fontSize: 15, color: cs.onSurface)),
          const Spacer(),
          _statChip('${_detectedCount}/${gestures.length}', cs.primary, cs),
          const SizedBox(width: 6),
          _statChip('✓ $_detectedCount', Colors.green, cs),
          const SizedBox(width: 6),
          _statChip('✗ $_missedCount', Colors.red, cs),
          const SizedBox(width: 8),
          GestureDetector(
            onTap: _resetAll,
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 6),
              decoration: BoxDecoration(
                color: cs.surfaceContainerHighest,
                borderRadius: BorderRadius.circular(8),
              ),
              child: Text('초기화', style: TextStyle(fontSize: 12, color: cs.onSurfaceVariant)),
            ),
          ),
        ],
      ),
    );
  }

  Widget _statChip(String text, Color color, ColorScheme cs) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: color.withOpacity(0.15),
        borderRadius: BorderRadius.circular(8),
      ),
      child: Text(text, style: TextStyle(fontSize: 12, fontWeight: FontWeight.w600, color: color)),
    );
  }

  Widget _sectionTitle(String title) {
    return Padding(
      padding: const EdgeInsets.only(top: 12, bottom: 4, left: 4),
      child: Text(title, style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: Colors.grey[500], letterSpacing: 1)),
    );
  }

  Widget _panel(String name, ColorScheme cs, {required Widget child}) {
    final g = gestures[name]!;
    return Container(
      margin: const EdgeInsets.only(bottom: 8),
      decoration: BoxDecoration(
        color: cs.surfaceContainer,
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: g.detected ? Colors.green : cs.outlineVariant),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            child: Row(
              children: [
                Container(
                  width: 8, height: 8,
                  decoration: BoxDecoration(
                    shape: BoxShape.circle,
                    color: g.detected ? Colors.green : cs.outlineVariant,
                  ),
                ),
                const SizedBox(width: 8),
                Text(g.label, style: const TextStyle(fontWeight: FontWeight.w600, fontSize: 13)),
                const Spacer(),
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                  decoration: BoxDecoration(
                    color: cs.surfaceContainerHighest,
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: Text('${g.count}회', style: TextStyle(fontSize: 11, color: cs.onSurfaceVariant)),
                ),
              ],
            ),
          ),
          child,
        ],
      ),
    );
  }

  Widget _gestureArea({required Widget child, double height = 80}) {
    final cs = Theme.of(context).colorScheme;
    return Container(
      height: height,
      margin: const EdgeInsets.fromLTRB(10, 0, 10, 10),
      decoration: BoxDecoration(
        color: cs.surfaceContainerHighest,
        borderRadius: BorderRadius.circular(8),
      ),
      child: child,
    );
  }

  // --- Individual panels ---

  Widget _tapPanel(ColorScheme cs) {
    return _panel('tap', cs, child: _gestureArea(
      child: GestureDetector(
        onTap: () => _detect('tap', '싱글 탭'),
        child: const Center(child: Text('탭하세요', style: TextStyle(fontSize: 12, color: Colors.grey))),
      ),
    ));
  }

  Widget _doubleTapPanel(ColorScheme cs) {
    return _panel('doubletap', cs, child: _gestureArea(
      child: GestureDetector(
        onDoubleTap: () => _detect('doubletap', '더블 탭'),
        child: const Center(child: Text('더블탭하세요', style: TextStyle(fontSize: 12, color: Colors.grey))),
      ),
    ));
  }

  Widget _longPressPanel(ColorScheme cs) {
    return _panel('longpress', cs, child: _gestureArea(
      child: GestureDetector(
        onLongPress: () => _detect('longpress', '롱프레스'),
        child: const Center(child: Text('길게 누르세요', style: TextStyle(fontSize: 12, color: Colors.grey))),
      ),
    ));
  }

  Widget _swipePanel(ColorScheme cs) {
    return _panel('swipe', cs, child: _gestureArea(
      child: GestureDetector(
        onPanStart: (d) => _swipeStart = d.globalPosition,
        onPanEnd: (d) {
          if (_swipeStart == null) return;
          final v = d.velocity.pixelsPerSecond;
          String dir;
          if (v.dx.abs() > v.dy.abs()) {
            dir = v.dx > 0 ? '→ 오른쪽' : '← 왼쪽';
          } else {
            dir = v.dy > 0 ? '↓ 아래' : '↑ 위';
          }
          _detect('swipe', '스와이프 $dir');
          _swipeStart = null;
        },
        child: const Center(child: Text('스와이프하세요', style: TextStyle(fontSize: 12, color: Colors.grey))),
      ),
    ));
  }

  Widget _pinchPanel(ColorScheme cs) {
    return _panel('pinch', cs, child: _gestureArea(
      child: GestureDetector(
        onScaleUpdate: (d) {
          if (d.pointerCount == 2 && (d.scale - 1.0).abs() > 0.1) {
            _detect('pinch', d.scale > 1 ? '핀치 줌 인' : '핀치 줌 아웃');
          }
        },
        child: const Center(child: Text('두 손가락으로 줌', style: TextStyle(fontSize: 12, color: Colors.grey))),
      ),
    ));
  }

  Widget _rotatePanel(ColorScheme cs) {
    return _panel('rotate', cs, child: _gestureArea(
      child: GestureDetector(
        onScaleUpdate: (d) {
          if (d.pointerCount == 2 && d.rotation.abs() > 0.15) {
            _detect('rotate', '회전 ${(d.rotation * 180 / pi).round()}°');
          }
        },
        child: const Center(child: Text('두 손가락으로 회전', style: TextStyle(fontSize: 12, color: Colors.grey))),
      ),
    ));
  }

  Widget _twoFingerScrollPanel(ColorScheme cs) {
    return _panel('twoscroll', cs, child: _gestureArea(
      child: GestureDetector(
        onScaleUpdate: (d) {
          if (d.pointerCount == 2 && (d.scale - 1.0).abs() < 0.05 && d.focalPointDelta.distance > 2) {
            _detect('twoscroll', '두 손가락 스크롤');
          }
        },
        child: const Center(child: Text('두 손가락으로 스크롤', style: TextStyle(fontSize: 12, color: Colors.grey))),
      ),
    ));
  }

  Widget _edgeSwipePanel(ColorScheme cs) {
    return _panel('edge', cs, child: Container(
      height: 80,
      margin: const EdgeInsets.fromLTRB(10, 0, 10, 10),
      decoration: BoxDecoration(
        color: cs.surfaceContainerHighest,
        borderRadius: BorderRadius.circular(8),
      ),
      child: LayoutBuilder(
        builder: (context, constraints) {
          return GestureDetector(
            onHorizontalDragStart: (d) {
              final x = d.localPosition.dx;
              if (x < 30) _edgeSide = '왼쪽';
              else if (x > constraints.maxWidth - 30) _edgeSide = '오른쪽';
              else _edgeSide = null;
            },
            onHorizontalDragEnd: (d) {
              if (_edgeSide != null) {
                _detect('edge', '엣지 스와이프 ($_edgeSide)');
                _edgeSide = null;
              }
            },
            child: const Center(child: Text('가장자리에서 스와이프', style: TextStyle(fontSize: 12, color: Colors.grey))),
          );
        },
      ),
    ));
  }

  Widget _pullToRefreshPanel(ColorScheme cs) {
    return _panel('ptr', cs, child: SizedBox(
      height: 80,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(10, 0, 10, 10),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(8),
          child: RefreshIndicator(
            onRefresh: () async {
              _detect('ptr', '풀 투 리프레시');
            },
            child: ListView(
              physics: const AlwaysScrollableScrollPhysics(),
              children: const [
                Padding(
                  padding: EdgeInsets.all(12),
                  child: Text('아래로 당기세요', style: TextStyle(fontSize: 12, color: Colors.grey)),
                ),
                Padding(padding: EdgeInsets.all(12), child: Text('컨텐츠 1', style: TextStyle(fontSize: 11, color: Colors.grey))),
                Padding(padding: EdgeInsets.all(12), child: Text('컨텐츠 2', style: TextStyle(fontSize: 11, color: Colors.grey))),
                Padding(padding: EdgeInsets.all(12), child: Text('컨텐츠 3', style: TextStyle(fontSize: 11, color: Colors.grey))),
              ],
            ),
          ),
        ),
      ),
    ));
  }

  Widget _inertiaScrollPanel(ColorScheme cs) {
    bool touchActive = false;
    return _panel('inertia', cs, child: SizedBox(
      height: 80,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(10, 0, 10, 10),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(8),
          child: NotificationListener<ScrollNotification>(
            onNotification: (n) {
              if (n is ScrollUpdateNotification && n.dragDetails == null) {
                _detect('inertia', '관성 스크롤');
              }
              return false;
            },
            child: ListView.builder(
              itemCount: 30,
              itemBuilder: (_, i) => Padding(
                padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                child: Text('항목 ${i + 1}', style: TextStyle(fontSize: 11, color: Colors.grey[600])),
              ),
            ),
          ),
        ),
      ),
    ));
  }

  Widget _textSelectionPanel(ColorScheme cs) {
    return _panel('textsel', cs, child: Padding(
      padding: const EdgeInsets.fromLTRB(14, 0, 14, 10),
      child: SelectableText(
        '이 텍스트를 길게 눌러 선택하세요. Lorem ipsum dolor sit amet, consectetur adipiscing elit. 텍스트를 선택하면 감지됩니다.',
        style: TextStyle(fontSize: 13, color: cs.onSurface, height: 1.5),
        onSelectionChanged: (sel, cause) {
          if (sel.baseOffset != sel.extentOffset) {
            _detect('textsel', '텍스트 선택');
          }
        },
      ),
    ));
  }

  Widget _nestedScrollPanel(ColorScheme cs) {
    return _panel('nested', cs, child: SizedBox(
      height: 100,
      child: Padding(
        padding: const EdgeInsets.fromLTRB(10, 0, 10, 10),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(8),
          child: NotificationListener<ScrollNotification>(
            onNotification: (n) {
              if (n is ScrollUpdateNotification) _detect('nested', '중첩 스크롤');
              return false;
            },
            child: ListView(
              children: [
                const Padding(padding: EdgeInsets.all(8), child: Text('외부 스크롤', style: TextStyle(fontSize: 11, color: Colors.grey))),
                SizedBox(
                  height: 80,
                  child: ListView.builder(
                    itemCount: 20,
                    itemBuilder: (_, i) => Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 2),
                      child: Text('내부 ${i + 1}', style: TextStyle(fontSize: 10, color: Colors.grey[600])),
                    ),
                  ),
                ),
                ...List.generate(10, (i) => Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 4),
                  child: Text('외부 ${i + 1}', style: TextStyle(fontSize: 10, color: Colors.grey[600])),
                )),
              ],
            ),
          ),
        ),
      ),
    ));
  }

  Widget _multiTouchPanel(ColorScheme cs) {
    return _panel('multi', cs, child: Container(
      height: 100,
      margin: const EdgeInsets.fromLTRB(10, 0, 10, 10),
      decoration: BoxDecoration(
        color: cs.surfaceContainerHighest,
        borderRadius: BorderRadius.circular(8),
      ),
      child: Listener(
        onPointerDown: (e) {
          setState(() {
            _touchPoints[e.pointer] = e.localPosition;
            _touchCount = _touchPoints.length;
            if (_touchCount >= 3) _detect('multi', '멀티터치 ${_touchCount}개');
          });
        },
        onPointerMove: (e) {
          setState(() {
            _touchPoints[e.pointer] = e.localPosition;
          });
        },
        onPointerUp: (e) {
          setState(() {
            _touchPoints.remove(e.pointer);
            _touchCount = _touchPoints.length;
          });
        },
        onPointerCancel: (e) {
          setState(() {
            _touchPoints.remove(e.pointer);
            _touchCount = _touchPoints.length;
          });
        },
        child: CustomPaint(
          painter: _TouchPainter(_touchPoints),
          child: Center(
            child: Text(
              _touchCount > 0 ? '$_touchCount 터치' : '3개 이상 터치',
              style: TextStyle(fontSize: 12, color: Colors.grey[500]),
            ),
          ),
        ),
      ),
    ));
  }

  Widget _backGesturePanel(ColorScheme cs) {
    return _panel('back', cs, child: _gestureArea(
      child: PopScope(
        canPop: false,
        onPopInvokedWithResult: (didPop, result) {
          if (!didPop) _detect('back', '뒤로가기 제스처');
        },
        child: const Center(child: Text('뒤로가기 제스처 사용', style: TextStyle(fontSize: 12, color: Colors.grey))),
      ),
    ));
  }

  Widget _keyboardPanel(ColorScheme cs) {
    return _panel('keyboard', cs, child: Padding(
      padding: const EdgeInsets.fromLTRB(10, 0, 10, 10),
      child: TextField(
        focusNode: _kbFocus,
        controller: _kbController,
        decoration: InputDecoration(
          hintText: '탭하여 키보드 열기 → 닫으면 감지',
          hintStyle: TextStyle(fontSize: 12, color: Colors.grey[600]),
          filled: true,
          fillColor: cs.surfaceContainerHighest,
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(8),
            borderSide: BorderSide(color: cs.outlineVariant),
          ),
          contentPadding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
        ),
        style: const TextStyle(fontSize: 14),
      ),
    ));
  }

  Widget _buildLogSection(ColorScheme cs) {
    return Container(
      height: 160,
      decoration: BoxDecoration(
        color: cs.surface,
        border: Border(top: BorderSide(color: cs.outlineVariant)),
      ),
      child: Column(
        children: [
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Row(
              children: [
                Text('📋 이벤트 로그', style: TextStyle(fontSize: 11, fontWeight: FontWeight.w700, color: Colors.grey[500], letterSpacing: 1)),
                const Spacer(),
                GestureDetector(
                  onTap: () => setState(() => logs.clear()),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                    decoration: BoxDecoration(
                      color: cs.surfaceContainerHighest,
                      borderRadius: BorderRadius.circular(6),
                    ),
                    child: Text('지우기', style: TextStyle(fontSize: 11, color: cs.onSurfaceVariant)),
                  ),
                ),
              ],
            ),
          ),
          Expanded(
            child: ListView.builder(
              padding: const EdgeInsets.symmetric(horizontal: 12),
              itemCount: logs.length,
              itemBuilder: (_, i) {
                final l = logs[i];
                return Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                  margin: const EdgeInsets.only(bottom: 2),
                  decoration: BoxDecoration(
                    color: cs.surfaceContainerHighest,
                    borderRadius: BorderRadius.circular(4),
                  ),
                  child: Row(
                    children: [
                      Text(l.time, style: TextStyle(fontSize: 10, fontFamily: 'monospace', color: Colors.grey[600])),
                      const SizedBox(width: 8),
                      Expanded(child: Text(l.message, style: const TextStyle(fontSize: 10, fontFamily: 'monospace', color: Colors.green))),
                    ],
                  ),
                );
              },
            ),
          ),
        ],
      ),
    );
  }

  @override
  void dispose() {
    _logScrollController.dispose();
    _kbFocus.dispose();
    _kbController.dispose();
    super.dispose();
  }
}

class _TouchPainter extends CustomPainter {
  final Map<int, Offset> points;
  static const colors = [Colors.indigo, Colors.green, Colors.red, Colors.amber, Colors.pink];

  _TouchPainter(this.points);

  @override
  void paint(Canvas canvas, Size size) {
    int i = 0;
    for (final entry in points.entries) {
      final paint = Paint()..color = colors[i % colors.length].withOpacity(0.7);
      canvas.drawCircle(entry.value, 18, paint);
      final tp = TextPainter(
        text: TextSpan(text: '${i + 1}', style: const TextStyle(color: Colors.white, fontSize: 11, fontWeight: FontWeight.bold)),
        textDirection: TextDirection.ltr,
      )..layout();
      tp.paint(canvas, entry.value - Offset(tp.width / 2, tp.height / 2));
      i++;
    }
  }

  @override
  bool shouldRepaint(covariant _TouchPainter old) => true;
}
