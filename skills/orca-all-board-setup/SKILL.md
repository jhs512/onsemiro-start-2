---
name: orca-all-board-setup
description: Orca 운영용 GitHub Projects all 보드를 준비한다. 보드 생성, 기존 보드 점검 또는 업데이트 요청을 처리할 때 사용한다.
---

# Orca all 보드 설정

- **점검**은 `orca-all-board-check`를 실행한다.
- **업데이트**는 `orca-all-board-update`를 실행한다. 업데이트 스킬이 체크를 먼저 실행한다.
- **생성**은 `orca-all-board-check`로 기존 보드가 있는지 확인한다. 해당 소유자에 `all` 보드가 없을 때 GitHub GraphQL의 `createProjectV2`로 만든다. 생성된 보드 번호를 넘겨 `orca-all-board-update`로 기본 필드, 요청된 저장소 연결과 프로젝트 뷰를 설정한다. 기존 보드가 확인되면 그 보드를 재사용한다.

소유자는 사용자 지정 값을 우선한다. 온세미로의 기존 보드는 [all #36](https://github.com/users/jhs512/projects/36)이다.
