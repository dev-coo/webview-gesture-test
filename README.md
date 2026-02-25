# WebView Gesture Test - Flutter vs React Native

모바일 WebView에서 제스처가 얼마나 잘 동작하는지 테스트하는 프로젝트입니다.

## 프로젝트 구성

| 프로젝트 | 설명 |
|----------|------|
| `webview_gesture_test/` | **Flutter WebView** - webview_flutter로 HTML 제스처 테스트 |
| `native_gesture_test/` | **Flutter Native** - 순수 Flutter GestureDetector (대조군) |
| `rn_webview_gesture_test/` | **React Native WebView** - react-native-webview로 동일 테스트 |

## 테스트 제스처 목록 (15종+)

### 🖐 Basic
- Single Tap / Double Tap / Long Press / Force Touch (3D Touch)

### 👆 Swipe
- 상/하/좌/우 4방향 스와이프

### 🤏 Multi-touch
- 핀치 줌 인/아웃 / 두 손가락 스크롤 / 두 손가락 회전 / 3개 이상 멀티터치

### 📱 Edge & System
- 화면 4방향 가장자리 스와이프 (뒤로가기 등)

### 📜 Scroll & Momentum
- 관성 스크롤 / Pull to Refresh / 중첩 스크롤 (nested)

### ✏️ Text & Input
- 텍스트 선택 (길게 눌러 드래그) / 키보드 닫기

### 🎯 Drag & Special
- 터치 드래그 / 연속 빠른 탭 (3회+)

## 결과 표시
- 🟢 **초록**: 정상 감지
- 🔴 **빨강**: 미감지
- 🟡 **노랑**: 부분 감지
- 상단 대시보드에서 전체 통계 확인
- 하단 이벤트 로그에서 실시간 확인

## 실행 방법

### Flutter WebView Test
```bash
cd webview_gesture_test
flutter pub get
flutter run
```

### Flutter Native Test (대조군)
```bash
cd native_gesture_test
flutter pub get
flutter run
```

### React Native WebView Test
```bash
cd rn_webview_gesture_test
npm install
npx react-native run-ios    # 또는
npx react-native run-android
```

## 비교 방법

1. 3개 앱을 각각 실기기에서 실행
2. 동일한 제스처를 각 앱에서 수행
3. 대시보드의 감지/미감지 카운트 비교
4. 스크린샷 찍어서 비교하면 한눈에 보임

## 알려진 WebView 문제들 (사전 참고)

- **Flutter WebView**: 핀치 줌, 엣지 스와이프, 중첩 스크롤에서 문제 보고 多
- **RN WebView**: 안드로이드에서 터치 이벤트 전파 이슈, iOS에서 뒤로가기 제스처 충돌
- 공통: 키보드 닫기, 텍스트 선택 UX가 네이티브와 다를 수 있음
