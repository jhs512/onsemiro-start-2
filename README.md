# 온세미로 스타트

Orca 마스터 봇과 프로젝트 봇을 위한 스킬 모음입니다.

## 전역 설치

공개 GitHub 저장소에서 설치합니다. 아래에서 사용하는 에이전트에 맞는 방법을 선택합니다.

### Codex

```sh
codex plugin marketplace add jhs512/onsemiro-start-2
codex plugin add onsemiro-start-skills@onsemiro-start
```

### Claude Code

```sh
claude plugin marketplace add jhs512/onsemiro-start-2
claude plugin install onsemiro-start-skills@onsemiro-start --scope user
```

### 스킬 파일로 설치

Codex와 Claude Code에 스킬 파일을 함께 설치할 수 있습니다. 같은 에이전트에 플러그인으로 설치한 경우에는 한 가지 설치 방식만 사용합니다.

```sh
npx skills@latest add https://github.com/jhs512/onsemiro-start-2.git --global --agent codex claude-code --skill '*' --yes
```

## 포함된 스킬

| 용도 | 스킬 |
| --- | --- |
| 마스터 봇 | [프로젝트 생성](skills/orca-project-create/SKILL.md), [프로젝트 하나 점검](skills/orca-project-check/SKILL.md), [전체 프로젝트 점검](skills/orca-project-check-all/SKILL.md), [all 보드 설정](skills/orca-all-board-setup/SKILL.md), [all 보드 점검](skills/orca-all-board-check/SKILL.md), [all 보드 업데이트](skills/orca-all-board-update/SKILL.md) |
| 프로젝트 봇 | [연관 이슈 연결](skills/orca-item-link-issue/SKILL.md), [Status 갱신](skills/orca-issue-sync-status/SKILL.md), [Needs you 대응](skills/orca-issue-needs-you/SKILL.md), [진행 댓글](skills/orca-issue-progress-comments/SKILL.md) |

[마스터 봇 SOUL 템플릿](templates/master-bot/SOUL.md)과 [프로젝트 봇 SOUL 템플릿](templates/project-bot/SOUL.md)도 제공합니다.
