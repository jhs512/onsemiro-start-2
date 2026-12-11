---
name: orca-all-board-setup
description: Orca 운영용 GitHub Projects all 보드를 준비한다. 보드 생성, 기존 보드 점검 또는 업데이트 요청을 처리할 때 사용한다.
---

# Orca all 보드 설정

- **점검**은 `orca-all-board-check`를 실행한다.
- **업데이트**는 `orca-all-board-update`를 실행한다. 업데이트 스킬이 체크를 먼저 실행한다.
- **생성**은 `orca-all-board-check`로 기존 보드가 있는지 확인한다. 해당 소유자에 `all` 보드가 없을 때 GitHub GraphQL의 `createProjectV2`로 만든다. 생성된 보드 번호를 넘겨 `orca-all-board-update`로 기본 필드, 요청된 저장소 연결과 프로젝트 뷰를 설정한다. 기존 보드가 확인되면 그 보드를 재사용한다. 새 보드와 재사용 보드 모두에서 `대기 사유`에 `사용자 답변` 옵션이 있는지 확인한 뒤 자동화를 등록한다.

소유자는 사용자 지정 값을 우선한다. 온세미로의 기존 보드는 [all #36](https://github.com/users/jhs512/projects/36)이다.

## 답변 전달 자동화 등록

Orca가 실행되는 호스트에서 이 스킬에 포함된 `reply-relay.sh`를 Bash로 실행한다. 현재 보드의 GitHub 사용자 소유자와 번호를 넘긴다. 기본 실행 봇은 `master`이고, 호스트에서 이름이 다르면 마지막 인수로 해당 마스터 봇 이름을 넘긴다.

```bash
bash /path/to/orca-all-board-setup/reply-relay.sh Install <소유자> <번호> [마스터-봇-이름]
```

Windows에서는 Git Bash를 사용한다. PowerShell에서 호출할 때는 `& 'C:/Program Files/Git/bin/bash.exe'` 뒤에 스크립트 경로와 인수를 붙인다. 호스트에 Node.js, GitHub CLI, Orca CLI가 필요하다. `gh`는 이 사용자 소유 보드를 조회하고 소유자 본인의 답변 댓글을 수정할 수 있는 계정으로 인증돼 있어야 한다. 모든 Orca 명령은 실행 호스트의 `--environment local`을 사용한다.

등록기는 호스트 사용자 홈의 `.orca/tools/all-reply-relay`에 스크립트를 설치한다. 동일한 보드와 봇이 확인되면 기존 자동화 ID를 재사용한다. 새 자동화는 `all 보드 답변 전달 (<소유자>/<번호>)`라는 이름으로 만든다. 온세미로의 최초 PowerShell 설정은 기존 이름과 ID를 재사용한다. 동일 대상 후보가 여러 개이거나 대상이 불명확하면 등록이 실패한다. 등록 결과의 ID와 활성 상태를 확인하고, 사용자가 꺼 둔 기존 자동화는 상태를 유지한다. 보드 설정은 등록 결과까지 보고한다.

사전 검사는 매분 실행되며 답변이 있으면 0, 없으면 1, 조회 실패면 2를 반환한다. 점검에는 설치한 스크립트의 `Probe <소유자> <번호>`와 Orca 자동화 실행 이력을 사용한다. Orca의 `automations run`은 사전 검사를 건너뛰고 전달을 시작하므로 읽기 전용 확인에는 사용하지 않는다. 실행이 강제 종료돼 잠금이 남았으면 실행 중인 등록 또는 전달 프로세스가 없는지 확인한 뒤 해당 `register.lock` 또는 `state/deliver.lock` 디렉터리만 정리한다. `state/accepted`에는 전달이 접수됐으나 댓글 표시가 남은 건을 기록한다.
