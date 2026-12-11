---
name: orca-issue-sync-status
description: 프로젝트 봇이 봇 아이템의 Status와 실제 작업 단계에 맞춰 연관 GitHub 이슈 및 all 보드 카드의 Status를 갱신한다.
---

# 연관 이슈 Status 갱신

1. 봇 아이템, 그 아이템에 연결된 이슈 URL, 해당 이슈의 [all 보드](https://github.com/users/jhs512/projects/36) 카드를 조회한다. 워커가 결과를 보고하면 프로젝트 봇이 전체 완료 조건과 실제 검증 결과를 확인한 뒤 상태를 결정한다.
2. 준비 전에는 `Backlog`, 착수 가능하면 `Todo`, 작업 중이면 `In progress`, 실제 리뷰 단계면 `In review`를 사용한다. `Waiting` 또는 `Needs you`인 동안에는 실제 작업 단계의 값을 유지한다. 완료는 `Done`, 진행하지 않기로 한 작업은 `Not planned`, 다른 이슈에서 같은 작업을 추적할 때는 `Duplicate`를 사용한다.
3. `gh project item-edit 36 --owner jhs512 --url <이슈 URL> --field Status --value <상태>`로 카드 상태를 맞춘다. 이슈 자체의 `Status`도 선택 가능한 경우 같은 값으로 맞추고, 이슈를 실제로 닫거나 다시 여는 것이 작업 결정에 포함되어 있으면 그 전환을 수행한다. 중복으로 닫을 때는 원본 이슈를 확인하고 남긴다.
4. 카드의 `Status`와 이슈의 열림·닫힘을 재조회한다. 필요한 작업이나 검증이 남아 있으면 `Done`으로 처리하지 않는다. 이슈 자체 `Status`와 보드 카드가 서로 다른 상태로 남으면 어떤 값이 남았는지 보고한다.
