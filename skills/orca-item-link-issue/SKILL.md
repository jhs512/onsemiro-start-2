---
name: orca-item-link-issue
description: 프로젝트 봇이 봇 아이템을 만들 때 GitHub all 보드의 연관 이슈 하나를 선택하거나 보드에 추가하고 연결한다.
---

# 봇 아이템에 연관 이슈 연결

1. 봇의 담당 저장소와 작업의 완료 조건을 확인한다. [all 보드](https://github.com/users/jhs512/projects/36)에서 작업과 연관된 이슈를 찾는다. 명시된 이슈가 있으면 저장소와 작업 범위를 확인하고 우선 사용한다.
2. 보드에 연관 이슈가 없으면 해당 저장소의 기존 이슈를 먼저 확인해 재사용한다. 필요한 경우 이슈를 만든 뒤 `gh project item-add 36 --owner jhs512 --url <이슈 URL>`로 보드에 추가한다.
3. 봇 아이템에 그 이슈 URL 하나를 `orca bot item link <아이템 번호> <이슈 URL> --json`으로 연결한다. `orca bot item show <아이템 번호> --json`과 보드 조회에서 같은 이슈인지 확인한다. 재시도할 때는 기존 카드와 링크를 확인하고 필요한 단계만 수행한다.
