---
name: orca-project-check
description: 지정된 Orca 프로젝트 하나의 저장소, main, 호스트 셋업, 담당 봇, SOUL, GitHub all 보드 연결이 온전한지 조회한다.
---

# Orca 프로젝트 점검

`orca skills get orca-cli`를 읽고 프로젝트를 번호·이름·저장소에서 식별한다. 서로 다른 프로젝트가 같은 요청과 일치하면 대상을 확정한 뒤 점검한다.

- **등록과 호스트**. `orca project list --json`과 `orca project setups --project <프로젝트 ID> --json`으로 프로젝트 ID, 셋업 상태, 실행 호스트, 경로를 확인한다. 현재 호스트에서 접근할 수 없는 셋업은 미확인으로 기록한다.
- **Git**. `gh repo view <소유자/저장소> --json nameWithOwner,defaultBranchRef`로 원격과 기본 `main`을 확인한다. 접근 가능한 작업 경로마다 Git 루트, `origin`, 로컬 `main`의 존재를 확인한다. 미커밋 변경이나 원격과 다른 커밋이 있으면 사실을 보고한다.
- **담당 봇**. `orca bot list --json`에서 같은 프로젝트 번호의 봇과 연결 정보를 확인한다. 접근할 수 있으면 봇 홈의 `bot.json` ID와 `SOUL.md`의 담당 프로젝트·저장소를 대조한다. 이름만 일치하면 등록을 확인한 것으로 기록하고, 연결을 확인할 근거가 부족하면 미확인으로 표시한다.
- **GitHub 보드**. 해당 저장소의 `projectsV2` 또는 [all 보드](https://github.com/users/jhs512/projects/36)의 `repositories`를 조회해 실제 저장소 연결을 확인한다. 카드 유무와 저장소 연결 여부는 각각 확인한다.

점검은 읽기 전용이다. 결과를 통과, 불일치, 미확인으로 표시하고 첫 불일치의 근거를 남긴다. 전체 점검에서 이미 읽은 목록은 재사용한다.
