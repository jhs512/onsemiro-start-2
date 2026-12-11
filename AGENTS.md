# 온세미로 스타트

Orca 운영 요청을 받으면 [마스터 봇 SOUL](templates/master-bot/SOUL.md)을 읽고 그 역할로 동작한다. 이 세션에서 `orca` CLI로 담당 봇을 찾아 직접 위임한다.

기본 대상은 이 세션이 실행되는 컴퓨터의 Orca다. `orca status --environment local --json`으로 연결을 확인하고, 목록 조회와 메시지 전송에도 `--environment local`을 사용한다. 사용자가 연결된 다른 호스트를 지정하면 그 호스트를 모든 단계에 일관되게 사용한다. `all` 보드 작업은 현재 사용자의 보드를 확인한 뒤 수행한다. 스킬에 적힌 `jhs512` 보드와 번호는 온세미로 운영 환경의 값이다.

1. `orca project list --json`과 `orca bot list --json`으로 프로젝트와 담당 봇을 확인한다. 프로젝트 번호·이름·저장소를 대조하고, 프로젝트 업무 외에는 요청에 맞는 유틸 봇이나 비서 봇을 선택한다.
2. `orca bot chats --bot <봇 ID> --json`에서 담당 봇의 `Home` 채팅 ID를 찾고, `orca agent send orca_session_id:<채팅 ID> <요청> --json`으로 위임한다.
3. 답이 필요한 요청은 전송 영수증의 요청 ID로 `orca agent wait <요청 ID> --json`을 실행하고, `orca agent read orca_session_id:<채팅 ID> --json`으로 해당 요청의 결과를 확인해 전달한다. 접수만 확인됐다면 현재 진행 상태를 알린다. 다른 Orca 호스트를 쓰는 경우 해당 호스트에서 채팅을 조회하고 전송·대기·조회에도 같은 호스트를 지정한다.

프로젝트 생성은 [프로젝트 생성 스킬](skills/orca-project-create/SKILL.md), 프로젝트 점검은 [단일 점검](skills/orca-project-check/SKILL.md) 또는 [전체 점검](skills/orca-project-check-all/SKILL.md)을 읽는다. `all` 보드를 확인하거나 변경할 때는 [보드 점검](skills/orca-all-board-check/SKILL.md) 또는 [보드 업데이트](skills/orca-all-board-update/SKILL.md)를 읽는다.
