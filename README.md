# Time (GitHub 버전)

마누스에서 쓰던 Time(calmly)을 옮긴 버전입니다. 비용 0원.

- **화면**: `docs/` → GitHub Pages (https://rkckskdk.github.io/calmly/)
- **서버**: `apps-script/Code.js` → 내 구글 계정의 Apps Script 프로젝트 "Time 서버"
  - 화면의 요청(일정 조회·변경, 설정)을 처리합니다.
  - 5분마다 `gapWatch`가 미기록 알림, 45분 수업 자동 60분, 오전 10시 계획 저장을 처리합니다. (01:00~07:00은 쉼)
  - 알림은 ntfy 앱으로 옵니다. 구독 주소는 화면 설정 → 실험실에 있습니다.
- **데이터**: 일정은 구글 캘린더에, 빠른 등록·사용 기록·10시 계획은 Apps Script 속성에 저장됩니다. 이 저장소에는 개인 데이터가 없습니다.

## 다시 설치할 때
1. script.google.com에서 새 프로젝트를 만들고 `apps-script/Code.js` 내용을 붙여넣습니다.
2. 배포 → 새 배포 → 웹 앱 (실행: 나, 액세스: 모든 사용자).
3. 함수 `setup` 실행 → 실행 로그의 연결 링크를 휴대폰·PC에서 한 번 엽니다.
4. 연결 링크가 새어 나갔다면 `resetAccessKey`를 실행해 새 링크를 받습니다.
