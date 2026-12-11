---
name: orca-all-board-update
description: GitHub Projects all 보드의 실제 불일치를 먼저 점검한 뒤 요청된 필드·저장소 연결·뷰 필터와 탭 순서를 수정하고 다시 검증한다.
---

# Orca all 보드 업데이트

1. 같은 보드에 `orca-all-board-check`를 먼저 실행한다. 결과에서 고칠 항목과 기존 값, 기대 값을 정한다. 해당 값이 이미 맞아졌으면 그대로 두고 다음 항목을 처리한다.
2. 누락 필드는 GitHub GraphQL의 `createProjectV2Field`, 기존 단일 선택 옵션은 `updateProjectV2Field`를 사용한다. 기존 옵션 ID, 색, 설명을 보존해 카드의 상태가 유지되게 한다. 저장소 연결은 `linkProjectV2ToRepository`로 추가하고, 교체 요청이면 새 연결을 확인한 후 이전 연결을 제거한다.
3. 뷰 필터는 기존 뷰 ID에 `updateProjectV2View`를 적용한다. 사용자에게 요청받은 누락 뷰를 추가하거나 탭 순서를 조정할 때는 현재 GitHub에서 지원하는 API 또는 보드 조작을 사용한다. GitHub가 부여한 뷰 번호는 해당 업데이트 API의 변경 필드에 없다. 번호와 프로젝트를 다시 대응시키면 기존 뷰 URL이 다른 프로젝트를 열 수 있으므로, 링크 변경이 포함된 재배치에는 사용자 결정을 먼저 받는다. 탭을 움직인 결과는 화면 순서 수정으로 기록한다.
4. 보드 교체가 요청에 포함돼 답변 전달 대상이 달라지면 `orca-all-board-setup`의 등록 절차를 새 대상에 적용하고, 교체 대상이던 이전 보드의 자동화 ID를 확인해 비활성화한다. 변경 뒤 `orca-all-board-check`를 다시 실행해 해소된 항목과 남은 불일치를 보고한다. 마스터 봇 아이템은 만들지 않는다.
