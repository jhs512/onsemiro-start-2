---
name: orca-issue-needs-you
description: 프로젝트 봇이 사용자 결정이 필요할 때 봇 아이템을 Needs you로 표시하고 GitHub all 보드의 답변 전달 조건을 설정하거나 이미 접수된 답변으로 작업을 재개한다.
---

# Needs you와 사용자 답변

- **질문이 생기면**. 봇 아이템의 소유 채팅에서 `orca bot item set <아이템 번호> --status needs-you ...`로 상황과 질문을 남긴다. [all 보드](https://github.com/users/jhs512/projects/36)의 연관 이슈 카드에서 `gh project item-edit 36 --owner jhs512 --url <이슈 URL> --field '대기 사유' --value '사용자 답변'`을 실행하고 값을 확인한다. 그 뒤 `orca-issue-progress-comments`로 GitHub 이슈에 질문을 게시한다.
- **답변이 오면**. Orca 아이템의 직접 답변이나 GitHub에서 전달된 댓글을 기존 질문과 대조한다. 작업을 계속할 답이 확인되면 기존 아이템을 `In progress`로 맞추고 `대기 사유`의 `사용자 답변` 값을 비운다. 아직 답이 필요한 경우 대기 상태를 유지하고 부족한 답을 안내한다. 재개 시 이미 실행 중인 작업을 확인하고 기존 세션 또는 워커로 이어 간다. 재개 댓글에는 결정과 다음 작업을 남긴다.
- **댓글 전달 조건**. 안내 형식은 `답변: …`이다. 현재 자동화는 열린 이슈에서 `대기 사유`를 설정한 뒤 `jhs512`가 남긴 해당 형식의 댓글을 확인한다. 댓글의 `접수됨`은 담당 봇에게 전달됐음을 표시한다. 작업 재개 여부는 봇 아이템의 상태로 확인한다.
