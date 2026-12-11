---
name: orca-project-check-all
description: 마스터 봇이 전체 Orca 프로젝트를 점검해 누락·중복된 저장소, 셋업, 담당 봇과 GitHub all 보드 연결을 확인한다.
---

# Orca 전체 프로젝트 점검

1. `orca skills get orca-cli`를 읽는다. `orca project list --json`, `orca repo list --json`, `orca bot list --json`, `orca host list --json`과 [all 보드](https://github.com/users/jhs512/projects/36)의 연결 저장소 목록을 한 번씩 조회한다. 프로젝트 목록의 `p-NNN` 등록을 점검 대상으로 삼는다.
2. `orca-project-check`의 확인 항목을 각 프로젝트에 적용한다. 전체 목록은 재사용하고, 프로젝트별 셋업·기본 브랜치·봇 지침의 확인 결과를 남긴다. 접근할 수 없는 호스트는 미확인으로 표시한다.
3. 프로젝트 번호·저장소·담당 봇의 중복과 누락을 확인한다. 등록 프로젝트와 대응하지 않는 번호가 붙은 봇 또는 보드 연결을 발견하면 함께 보고한다. 번호 사이의 빈칸은 참고 정보로만 기록한다.
4. 프로젝트 수와 통과·불일치·미확인 수를 먼저 보고하고, 문제가 있는 항목에는 프로젝트 번호와 확인 근거를 붙인다. 등록, 봇, 이슈 및 보드에는 쓰지 않으며 마스터 쪽 봇 아이템을 만들지 않는다.
