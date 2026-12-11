const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const receiptMarker = '<!-- orca-all-reply-relay -->';
const legacyName = 'all 보드 답변 전달';
const schedule = '* * * * *';
const timeout = 45;
const windows = process.platform === 'win32';
const gh = 'gh';
const orca = process.env.ORCA_CLI_COMMAND ||
  (process.env.ORCA_DEV_REPO_ROOT ? 'orca-dev' :
    process.platform === 'linux' && !process.env.ORCA_TERMINAL_HANDLE ? 'orca-ide' : 'orca');

const boardQuery = `query($owner: String!, $number: Int!, $cursor: String) {
  user(login: $owner) {
    projectV2(number: $number) {
      title
      items(first: 100, after: $cursor) {
        pageInfo { hasNextPage endCursor }
        nodes {
          fieldValueByName(name: "대기 사유") {
            ... on ProjectV2ItemFieldSingleSelectValue { name updatedAt }
          }
          content { ... on Issue { number url state repository { nameWithOwner } } }
        }
      }
    }
  }
}`;

function json(executable, args, input) {
  const result = spawnSync(executable, args, {
    encoding: 'utf8',
    input: input === undefined ? undefined : JSON.stringify(input),
    maxBuffer: 32 * 1024 * 1024,
    windowsHide: true,
  });
  const action = `${path.basename(executable)} ${args.slice(0, 2).join(' ')}`;
  if (result.error) throw new Error(`${action}: ${result.error.message}`);
  if (result.status !== 0) throw new Error(`${action} 실패: ${result.stderr.trim() || result.signal || result.status}`);
  try {
    return JSON.parse(result.stdout);
  } catch {
    throw new Error(`${action}: JSON 응답을 읽을 수 없음`);
  }
}

function orcaResult(args) {
  const response = json(orca, [...args, '--environment', 'local', '--json']);
  if (!response.ok) throw new Error(`Orca ${args.slice(0, 2).join(' ')} 실패`);
  return response.result;
}

function sameLogin(login, owner) {
  return login?.toLowerCase() === owner;
}

function requireOwner(owner) {
  if (!sameLogin(json(gh, ['api', 'user']).login, owner)) {
    throw new Error(`GitHub CLI 인증 계정이 보드 소유자 ${owner}와 일치해야 합니다.`);
  }
}

function* waitingIssues(owner, number) {
  let cursor = null;
  do {
    const response = json(gh, ['api', 'graphql', '--input', '-'], {
      query: boardQuery, variables: { owner, number, cursor },
    });
    const board = response.data?.user?.projectV2;
    if (response.errors?.length || board?.title !== 'all' || !board.items) {
      throw new Error(`GitHub all 보드 확인 실패: ${owner}/${number}`);
    }
    for (const { content, fieldValueByName: field } of board.items.nodes) {
      if (content?.state === 'OPEN' && field?.name === '사용자 답변' && field.updatedAt) {
        yield { issue: content, since: timestamp(field.updatedAt) };
      }
    }
    const { hasNextPage, endCursor } = board.items.pageInfo;
    if (!hasNextPage) return;
    if (!endCursor || endCursor === cursor) throw new Error('GitHub 보드 페이지 커서 확인 실패');
    cursor = endCursor;
  } while (true);
}

function timestamp(value) {
  const time = Date.parse(value);
  if (!Number.isFinite(time)) throw new Error('GitHub 날짜 확인 실패');
  return time;
}

function pendingReply(comment, owner, since) {
  return sameLogin(comment.user?.login, owner) &&
    comment.user.type === 'User' &&
    timestamp(comment.created_at) > since &&
    typeof comment.body === 'string' &&
    !comment.body.includes(receiptMarker) &&
    /^[ \t]*답변[ \t]*[:：][ \t]*\S/u.test(comment.body);
}

function* replies(owner, number) {
  for (const { issue, since } of waitingIssues(owner, number)) {
    const repo = issue.repository.nameWithOwner;
    const endpoint = `repos/${repo}/issues/${issue.number}/comments`;
    const pages = json(gh, ['api', '-X', 'GET', endpoint, '-f',
      `since=${new Date(since).toISOString().replace(/\.\d{3}Z$/, 'Z')}`,
      '-F', 'per_page=100', '--paginate', '--slurp']);
    for (const page of pages) {
      for (const comment of page) {
        if (pendingReply(comment, owner, since)) yield { issue, repo, comment, since };
      }
    }
  }
}

function projectHome(projects, repo) {
  const matches = projects.filter(project =>
    project.gitRemoteIdentity?.canonicalKey?.toLowerCase() === `github.com/${repo.toLowerCase()}`);
  if (matches.length !== 1 || !/^p-\d{3}-.+$/u.test(matches[0].displayName)) {
    throw new Error(`담당 Orca 프로젝트를 하나로 확인할 수 없음: ${repo}`);
  }
  const bot = `pb-${matches[0].displayName.slice(2)}`;
  const homes = orcaResult(['bot', 'chats', '--bot', bot]).chats.filter(chat => chat.title === 'Home');
  if (homes.length !== 1 || !homes[0].id) throw new Error(`담당 봇 홈 채팅을 확인할 수 없음: ${bot}`);
  return { bot, chatId: homes[0].id };
}

function deliver(owner, number, stateDir) {
  const lock = path.join(stateDir, 'deliver.lock');
  if (!takeLock(lock)) return 1;
  try {
    let projects;
    for (const { issue, repo, comment, since } of replies(owner, number)) {
      const endpoint = `repos/${repo}/issues/comments/${comment.id}`;
      const current = json(gh, ['api', endpoint]);
      if (!pendingReply(current, owner, since)) continue;

      if (!projects) {
        requireOwner(owner);
        projects = orcaResult(['repo', 'list']).repos;
      }
      const accepted = path.join(stateDir, 'accepted', repo.toLowerCase(), String(comment.id));
      if (!fs.existsSync(accepted)) {
        fs.mkdirSync(path.dirname(accepted), { recursive: true });
        const { bot, chatId } = projectHome(projects, repo);
        const note = `GitHub all에서 답변을 기다리던 이슈에 오너의 새 답변이 달렸습니다. 이슈: ${issue.url} 댓글: ${comment.html_url}. 해당 댓글을 읽고 기존 질문에 대한 답인지 확인한 뒤, 같은 작업을 이어서 처리해 주세요.`;
        const receipt = orcaResult(['agent', 'send', `orca_session_id:${chatId}`, note]);
        if (receipt.status !== 'accepted') throw new Error(`Orca 답변 전달 확인 실패: ${bot}`);
        fs.writeFileSync(accepted, 'accepted\n', { flag: 'wx', mode: 0o600 });
        console.log(`Delivered ${comment.html_url} to ${bot}`);
      }

      const latest = json(gh, ['api', endpoint]);
      if (!sameLogin(latest.user?.login, owner)) throw new Error(`답변 작성자 확인 실패: ${comment.id}`);
      if (!latest.body.includes(receiptMarker)) {
        const body = `${latest.body}\n\n**접수됨** ${receiptMarker}`;
        const updated = json(gh, ['api', '--method', 'PATCH', endpoint, '--input', '-'], { body });
        if (updated.body !== body) throw new Error(`GitHub 답변 처리 표시 확인 실패: ${comment.id}`);
      }
      fs.unlinkSync(accepted);
    }
    return 0;
  } finally {
    fs.rmdirSync(lock);
  }
}

function takeLock(dir) {
  fs.mkdirSync(path.dirname(dir), { recursive: true, mode: 0o700 });
  try {
    fs.mkdirSync(dir, { mode: 0o700 });
    return true;
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
    const held = fs.statSync(dir, { throwIfNoEntry: false });
    if (held && Date.now() - held.mtimeMs > 60 * 60 * 1000) {
      throw new Error(`잠금이 1시간 넘게 유지 중입니다. 실행을 확인하세요: ${dir}`);
    }
    return false;
  }
}

function quote(file) {
  const normalized = windows ? file.replaceAll('\\', '/') : file;
  if (windows) {
    if (/["%!\r\n]/.test(normalized)) throw new Error(`사전 검사에서 지원하지 않는 경로: ${file}`);
    return `"${normalized}"`;
  }
  return "'" + normalized.replaceAll("'", "'\\''") + "'";
}

function install(owner, number, relayDir, botName) {
  const lock = path.join(relayDir, 'register.lock');
  if (!takeLock(lock)) throw new Error('다른 답변 전달 등록이 진행 중입니다.');
  try {
    requireOwner(owner);
    const board = json(gh, ['project', 'view', String(number), '--owner', owner, '--format', 'json']);
    if (board.title !== 'all') throw new Error(`GitHub all 보드 확인 실패: ${owner}/${number}`);

    const boardKey = `${owner}/${number}`;
    const name = `${legacyName} (${boardKey})`;
    const bash = process.env.ORCA_RELAY_BASH;
    if (!bash || !path.isAbsolute(bash)) throw new Error('Bash 실행 경로를 확인할 수 없음');
    const script = path.join(relayDir, 'reply-relay.sh');
    const command = mode => `${quote(bash)} ${quote(script)} ${mode} ${owner} ${number}`;
    const precheck = command('Probe');
    const prompt = `GitHub all 보드 ${boardKey}의 새 사용자 답변을 담당 프로젝트 봇 홈 채팅으로 전달합니다. 다음 Bash 명령을 1회 실행한 뒤 종료하세요. 댓글 접수 표시는 스크립트가 처리합니다. 명령을 실행하는 것 외에는 GitHub 댓글이나 이슈를 수정하거나 Orca 아이템을 만들지 마세요.\n${command('Deliver')}`;

    const bots = orcaResult(['bot', 'list']).bots.filter(bot => bot.name === botName);
    if (bots.length !== 1 || !bots[0].id) throw new Error(`자동화 실행 봇을 하나로 확인할 수 없음: ${botName}`);
    const botId = bots[0].id;
    const automations = orcaResult(['automations', 'list']).automations;
    const savedCommand = automation => automation.precheck?.command;
    const isOriginal = automation => owner === 'jhs512' && number === 36 &&
      automation.name === legacyName &&
      /^powershell\.exe -NoProfile -NonInteractive -ExecutionPolicy Bypass -File "[A-Za-z]:\\[^"]*\\\.orca\\tools\\all-reply-relay\\check\.ps1" -Mode Probe$/i.test(savedCommand(automation)) &&
      automation.prompt?.endsWith(savedCommand(automation).replace(/Probe$/, 'Deliver'));
    const isSameBoard = automation => {
      const saved = savedCommand(automation);
      const suffix = ` ${quote(script)} Probe ${owner} ${number}`;
      if (!saved?.endsWith(suffix)) return false;
      const executable = saved.slice(0, -suffix.length);
      return windows ? /^"[A-Za-z]:\/[^"]+\/bash\.exe"$/i.test(executable) :
        /^'(?:[^']|'\\'')+\/bash'$/u.test(executable);
    };

    const matches = automations.filter(automation =>
      automation.name === name || isSameBoard(automation) || isOriginal(automation));
    if (matches.length > 1) throw new Error(`같은 보드의 자동화가 여러 개입니다: ${boardKey}`);
    const existing = matches[0];
    if (existing && ((!isOriginal(existing) && !isSameBoard(existing)) || existing.bot?.botId !== botId)) {
      throw new Error(`자동화의 보드 또는 실행 봇이 일치하지 않습니다: ${existing.id}`);
    }
    if (!existing && owner === 'jhs512' && number === 36 &&
        automations.some(automation => automation.name === legacyName)) {
      throw new Error('기존 답변 전달 자동화의 대상을 확인할 수 없습니다.');
    }

    for (const file of ['reply-relay.cjs', 'reply-relay.sh']) {
      const staged = path.join(relayDir, `.${file}.new`);
      fs.writeFileSync(staged, fs.readFileSync(path.join(__dirname, file)), { mode: 0o700 });
      fs.renameSync(staged, path.join(relayDir, file));
    }

    const args = ['--prompt', prompt, '--precheck', precheck, '--precheck-timeout', String(timeout)];
    let saved = existing;
    if (!existing) {
      saved = orcaResult(['automations', 'create', '--name', name, '--bot', botName,
        '--runs-in', 'new', '--results-to', 'none', '--trigger', schedule, ...args]).automation;
    } else if (existing.prompt !== prompt || existing.precheck?.command !== precheck ||
               existing.precheck.timeoutSeconds !== timeout || existing.rrule !== schedule) {
      if (existing.rrule !== schedule) args.push('--trigger', schedule);
      saved = orcaResult(['automations', 'edit', existing.id, ...args]).automation;
    }
    const confirmed = orcaResult(['automations', 'show', saved.id]).automation;
    if (confirmed.precheck?.command !== precheck || confirmed.precheck.timeoutSeconds !== timeout ||
        confirmed.prompt !== prompt || confirmed.rrule !== schedule || confirmed.bot?.botId !== botId) {
      throw new Error(`Orca 자동화 저장 확인 실패: ${saved.id}`);
    }
    console.log(JSON.stringify({
      id: confirmed.id, name: confirmed.name, enabled: confirmed.enabled, precheck: confirmed.precheck,
    }));
  } finally {
    fs.rmdirSync(lock);
  }
}

try {
  const [mode, login, numberArg, botName = 'master', ...extra] = process.argv.slice(2);
  if (!['Probe', 'Deliver', 'Install'].includes(mode) || !/^[a-z\d](?:[a-z\d-]{0,38})$/i.test(login || '') ||
      !/^[1-9]\d{0,9}$/.test(numberArg || '') || Number(numberArg) > 2147483647 || extra.length ||
      (mode !== 'Install' && process.argv.length !== 5)) {
    throw new Error('사용법: bash reply-relay.sh Probe|Deliver|Install <보드 소유자> <보드 번호> [실행 봇 이름]');
  }
  const owner = login.toLowerCase();
  const number = Number(numberArg);
  const relayDir = path.join(os.homedir(), '.orca', 'tools', 'all-reply-relay');
  const stateDir = path.join(relayDir, 'state');
  if (mode === 'Install') install(owner, number, relayDir, botName);
  if (mode === 'Probe') process.exitCode = replies(owner, number).next().done ? 1 : 0;
  if (mode === 'Deliver') process.exitCode = deliver(owner, number, stateDir);
} catch (error) {
  console.error(error.message);
  process.exitCode = 2;
}
