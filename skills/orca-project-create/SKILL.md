---
name: orca-project-create
description: 새 Orca 프로젝트와 담당 프로젝트 봇을 등록하거나 지정된 GitHub 저장소를 새 프로젝트에 연결한다. 마스터 봇이 프로젝트 생성과 등록을 요청받았을 때 사용한다.
---

# Orca 프로젝트 생성

1. `orca skills get orca-cli`를 읽는다. `orca project list --json`, `orca repo list --json`, `orca bot list --json`, `orca host list --json`로 기존 연결을 확인한다. 같은 프로젝트가 있으면 재사용한다. 이름이 같아도 연결된 저장소가 다르면 별개로 취급한다.
2. 프로젝트명, 실행 호스트, GitHub 저장소를 정한다. 신규 번호가 지정되지 않았다면 등록된 프로젝트와 봇의 번호를 확인하고 다음 번호를 사용한다. 이름은 프로젝트 `p-NNN-이름`, 담당 봇 `pb-NNN-이름`, 신규 저장소 `p-NNN-영문-slug`를 기본으로 하되 사용자가 지정한 이름과 기존 저장소 이름을 우선한다.
3. 사용자가 지정한 기존 저장소를 사용하거나, 신규 생성 요청이면 저장소를 만들고 `main`을 기본 브랜치로 확인한다. 공개 범위가 정해지지 않은 새 저장소는 비공개로 만든다. 기존 저장소에서 `main`이 기본이 아니면 현재 브랜치와 필요한 결정을 보고한다. 기존 저장소의 기본 브랜치 변경은 요청 범위에 포함될 때 수행한다.
4. 대상 호스트에 작업 사본을 준비한다. 로컬에서는 검증한 저장소를 각 프로젝트 폴더에 클론해 `orca repo add --path <경로> --kind git`로 등록한다. 원격 호스트는 `orca project setup-clone --help`로 지원 경로를 확인한다. Orca 프로젝트 표시 이름, 셋업 경로, Git `origin`과 기본 워크트리를 읽어 등록 결과를 확인한다.
5. [GitHub Projects의 all 보드](https://github.com/users/jhs512/projects/36)에 저장소 연결을 확인하고 빠져 있으면 GitHub GraphQL의 `linkProjectV2ToRepository`로 연결한다. 프로젝트와 저장소 ID를 먼저 조회한다.
6. 담당 봇이 없으면 마스터 봇 채팅에서 `orca bot create --offer --name <봇 이름> --purpose <담당 역할> --worktree id:<워크트리 ID>`로 생성 카드를 제안한다. 사용자가 만들기를 선택한 뒤 실제 등록을 재조회한다. 봇 홈의 `bot.json` ID가 등록된 봇과 일치하는 것을 확인해, p-000 저장소의 `templates/project-bot/SOUL.md`를 프로젝트명과 저장소명에 맞춰 적용한다. 로컬 사본이 없으면 `gh api repos/jhs512/onsemiro-start-2/contents/templates/project-bot/SOUL.md --jq .content`의 Base64 본문을 UTF-8로 읽는다. 기존 담당 봇의 맞춤 지침은 유지하고 필요한 프로젝트 정보만 갱신한다.
7. `orca-project-check`로 결과를 점검한다. 미완료 단계가 있으면 재사용할 수 있는 생성 결과와 남은 이유를 보고한다. 마스터는 이 등록을 위한 봇 아이템을 만들지 않는다.
