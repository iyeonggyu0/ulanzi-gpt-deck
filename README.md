# Ulanzi GPT Deck

Ulanzi Deck에서 Windows용 ChatGPT/Codex의 사용량과 작업 상태를 확인하고, 승인 요청과 답변 생성을 제어하는 비공식 플러그인입니다.

> **시험 단계:** 기존 버전의 여섯 기능은 D200에서 테스트했습니다. 이 저장소의 배포 준비 버전은 의존성 변경 후 실기기 재검증이 필요합니다. OpenAI와 Ulanzi의 공식 제품이 아닙니다.

## 기능

| 기능 | 설명 |
| --- | --- |
| 5H | Codex의 5시간 사용량 한도에서 남은 비율 표시 |
| WEEK | Codex의 주간 사용량 한도에서 남은 비율 표시 |
| 수락 | 화면의 권한 요청을 한 번 허용 |
| 거절 | 화면의 권한 요청을 거절 |
| 정지 | 생성 중인 응답 또는 작업 중지 |
| 상태 | 대기·작업 중·승인 대기·완료·오류 상태 표시 |

상태 표시는 화면에서 관찰한 정보를 바탕으로 판단합니다. 특히 완료는 작업 중 상태가 끝난 것을 추정하므로 실제 결과와 다를 수 있습니다. 사용량 정보가 제공되지 않으면 `--`로 표시됩니다.

## 사용 화면
각 정지, 수락, 거절, 음성 인식 버튼은 GPT와 상호작용 하며 상태가 변환되며, 버튼을 물리적으로 클릭시 수락, 정지, 거절, 음성인식 on/off가 가능

### 기본 상태
<img width="1169" height="695" alt="Frame 124" src="https://github.com/user-attachments/assets/bedee3b7-59fb-437b-a62a-ccc03f7666ad" />
<br/>

### GPT 답변 중 상태
<img width="1169" height="695" alt="Frame 125" src="https://github.com/user-attachments/assets/6c77c390-6410-4178-84e3-ab475e1c085d" />
<br/>

### 사용자 권한 허용 및 거절 대기
<img width="1169" height="695" alt="Frame 126" src="https://github.com/user-attachments/assets/152eb9c7-48ef-44b5-9558-e15395157e4b" />
<br/>

### 답변 완료
<img width="1169" height="695" alt="Frame 127" src="https://github.com/user-attachments/assets/e297fb62-1b8c-4a69-91ba-00c12dd4ec92" />
<br/>

### 음성 인식 진행 중
<img width="1169" height="695" alt="Frame 128" src="https://github.com/user-attachments/assets/2ea2f859-6166-448d-b202-0f9b1c1e35c8" />
<br/>



## 요구 사항

- Windows 10 이상
- Ulanzi Studio와 Ulanzi Deck
- 해당 ChatGPT/Codex Windows 앱 및 로그인된 Codex 환경
- Node.js와 npm

앱 버전, 언어, 창의 개수에 따라 일부 기능이 동작하지 않을 수 있습니다.

## 설치

1. 이 저장소를 다운로드하거나 복제합니다.
2. PowerShell에서 `com.ulanzi.aideckstable.ulanziPlugin` 폴더로 이동합니다.
3. 아래 명령으로 필요한 라이브러리를 설치합니다.

   ```powershell
   npm install --omit=dev --ignore-scripts
   ```

4. Ulanzi Studio를 완전히 종료합니다.
5. 플러그인 폴더를 아래 위치에 복사합니다.

   ```text
   %APPDATA%\Ulanzi\UlanziDeck\Plugins\
   ```

6. Ulanzi Studio를 다시 실행하고 원하는 기능을 덱의 버튼에 배치합니다.

기존에 같은 UUID의 AI Deck 플러그인이 설치되어 있다면 먼저 해당 폴더를 별도 위치에 백업하세요. 두 버전은 동시에 사용할 수 없습니다.

## 사용 및 주의사항

- 승인 또는 거절 버튼을 누르기 전에 ChatGPT/Codex 화면의 요청 내용과 대상을 직접 확인하세요.
- 승인·거절·정지는 Windows UI Automation으로 앱의 화면 버튼을 찾아 동작합니다. UI 변경이나 여러 창이 열린 상황에서는 동작하지 않을 수 있습니다.
- 사용량은 로컬 Codex `app-server`의 `account/rateLimits/read` 요청을 통해 조회합니다. Codex 자체의 네트워크 통신은 해당 앱의 설정과 정책을 따릅니다.
- 상태 진단 정보는 임시 폴더의 `d200-status-v08.log`에 기록됩니다.
- 포함된 Windows 보조 실행 파일은 디지털 서명되지 않았습니다. 관련 C# 소스는 플러그인의 `plugin` 폴더에 있습니다.

## 라이선스 및 출처

- 포함된 Ulanzi API: Apache License 2.0 — [라이선스](com.ulanzi.aideckstable.ulanziPlugin/ulanzi-api/LICENSE)
- 설치되는 `ws`: MIT — 설치 후 `node_modules/ws/LICENSE` 참조
- 이 프로젝트에서 별도로 작성된 코드와 이미지의 라이선스 및 이미지 배포 권한은 아직 확정되지 않았습니다.
