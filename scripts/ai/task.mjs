import { readFile, writeFile, mkdir, lstat, realpath, open } from 'node:fs/promises';
import { resolve, relative, dirname, isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const exec = promisify(execFile);
const project = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const models = new Set(['qwen2.5-coder:7b', 'qwen3.5:9b']);
const checks = new Set(['typecheck', 'lint', 'test', 'build']);
const endpoint = 'http://127.0.0.1:11434';
const args = process.argv.slice(2);
const option = (name, fallback) => {
  const index = args.indexOf(name);
  return index < 0 ? fallback : args[index + 1];
};
const mode = option('--mode', 'HYBRID').toUpperCase();
const model = option('--model', 'qwen3.5:9b');
const allowChecks = args.includes('--allow-checks');

if (args.includes('--help')) {
  console.log(
    'node scripts/ai/task.mjs --task task.json --workspace <isolated-git-worktree> [--mode LOCAL|HYBRID|CODEX] [--model qwen2.5-coder:7b|qwen3.5:9b] [--allow-checks]',
  );
  process.exit(0);
}

const blocked =
  /(^|\/)(\.[^/]+|node_modules|incoming|referencias|references|private|qa|dist|playwright-report|test-results)(\/|$)/i;
const secretName = /(credential|secret|token|password|auth\.json)/i;
function cleanPath(name) {
  if (
    typeof name !== 'string' ||
    !name ||
    name.includes('\\') ||
    name.includes(':') ||
    isAbsolute(name)
  )
    throw new Error('Use a relative POSIX file path.');
  if (
    name.split('/').some((part) => !part || part === '..' || part === '.') ||
    blocked.test(name) ||
    secretName.test(name)
  )
    throw new Error('Private, ignored or traversing path denied.');
  return name;
}

async function safePath(root, name, mayCreate = false) {
  cleanPath(name);
  const target = resolve(root, name);
  if (relative(root, target).startsWith('..')) throw new Error('Outside workspace.');
  let cursor = root;
  for (const part of name.split('/')) {
    cursor = join(cursor, part);
    try {
      if ((await lstat(cursor)).isSymbolicLink())
        throw new Error('Symlinks and junctions are not allowed.');
    } catch (error) {
      if (mayCreate && error.code === 'ENOENT') continue;
      throw error;
    }
  }
  return target;
}

async function git(cwd, gitArgs) {
  return (await exec('git', gitArgs, { cwd, maxBuffer: 2_000_000, timeout: 15_000 })).stdout.trim();
}

async function main() {
  if (!['LOCAL', 'HYBRID', 'CODEX'].includes(mode) || !models.has(model))
    throw new Error('Unsupported mode or model; cloud model names are forbidden.');
  const taskFile = option('--task');
  const workspaceArg = option('--workspace');
  if (!taskFile || !workspaceArg)
    throw new Error('--task and --workspace are required. See --help.');
  const task = JSON.parse((await readFile(resolve(taskFile), 'utf8')).replace(/^\uFEFF/, ''));
  if (
    typeof task.goal !== 'string' ||
    !task.goal.trim() ||
    !Array.isArray(task.files) ||
    task.files.length > 12
  )
    throw new Error('Task needs goal and files (maximum 12).');
  const writable = new Set(task.files.map(cleanPath));
  for (const path of writable) {
    if (
      !/\.(tsx?|css|md|json)$/.test(path) ||
      /(^|\/)(AGENTS\.md|package.*\.json|.*config\.[^/]+|.*lock[^/]*)$/i.test(path)
    )
      throw new Error(`Protected configuration: ${path}`);
  }
  const requestedChecks = task.checks ?? ['typecheck', 'lint', 'test', 'build'];
  if (!Array.isArray(requestedChecks) || requestedChecks.some((name) => !checks.has(name)))
    throw new Error('Unknown check requested.');
  const workspace = await realpath(resolve(workspaceArg));
  if (workspace.toLowerCase() === (await realpath(project)).toLowerCase())
    throw new Error('Main checkout is protected. Create a separate Git worktree first.');
  if (!(await lstat(join(workspace, '.git'))).isFile())
    throw new Error('Workspace must be a linked Git worktree.');
  const common = await git(workspace, ['rev-parse', '--path-format=absolute', '--git-common-dir']);
  if (
    common.toLowerCase() !==
    (await git(project, ['rev-parse', '--path-format=absolute', '--git-common-dir'])).toLowerCase()
  )
    throw new Error('Worktree belongs to another repository.');
  const branch = await git(workspace, ['branch', '--show-current']);
  if (!branch || ['main', 'master'].includes(branch))
    throw new Error('Use an explicit task branch.');
  if (await git(workspace, ['status', '--porcelain']))
    throw new Error('Worktree must be clean; existing edits are never overwritten.');

  const id = new Date().toISOString().replace(/[:.]/g, '-') + '-' + process.pid;
  const logDir = join(project, 'qa', 'ai', id);
  await mkdir(logDir, { recursive: true });
  const lockPath = join(workspace, '.momo-ai.lock');
  const lock = await open(lockPath, 'wx');
  await lock.writeFile(
    JSON.stringify({ pid: process.pid, task: id, started: new Date().toISOString() }),
  );
  const began = Date.now();
  const record = {
    id,
    mode,
    model,
    workspace,
    branch,
    goal: task.goal,
    files: [...writable],
    started: new Date().toISOString(),
    attempts: task.attempt ?? 1,
    toolTurns: 0,
    tools: [],
    checks: [],
    status: 'running',
    remoteRequests: 0,
  };
  const save = () =>
    writeFile(
      join(logDir, 'result.json'),
      JSON.stringify({ ...record, elapsedSeconds: (Date.now() - began) / 1000 }, null, 2),
    );
  const handoff = async (reason) => {
    record.status = 'needs-review';
    record.reason = reason;
    await writeFile(
      join(logDir, 'HANDOFF.md'),
      `# Task ${id}\n\nMode: ${mode}. No remote model was invoked.\n\n## Goal\n${task.goal}\n\n## Allowed files\n${[...writable].map((f) => '- ' + f).join('\n')}\n\n## Constraints\n${task.constraints || 'Preserve existing architecture and artistic direction.'}\n\n## Escalation evidence\n${reason}\n\n## Changes and checks\nSee result.json and diff.patch locally.\n\n## Next action\nReview the diff and test evidence. Select only necessary files and redact private data before explicitly authorizing a separate Codex cloud session. Do not merge or push automatically.\n`,
    );
  };
  try {
    if (mode === 'CODEX') {
      await handoff(
        'CODEX mode prepares context only. Open a separate authenticated Codex session after reviewing this handoff and approving remote use. This command never starts remote inference.',
      );
      return;
    }
    const tags = await fetch(`${endpoint}/api/tags`, { signal: AbortSignal.timeout(5000) }).then(
      (r) => r.json(),
    );
    if (!tags.models?.some((item) => item.name === model))
      throw new Error(`Install the local model first: ${model}`);
    // Send the authoritative root guidance and nested scoped instructions only.
    // Broad project-state/roadmap documents are available through read_file when needed.
    const roots = new Set(['AGENTS.md']);
    for (const file of writable) {
      const pieces = file.split('/').slice(0, -1);
      while (pieces.length) {
        roots.add(pieces.join('/') + '/AGENTS.md');
        pieces.pop();
      }
    }
    const guidance = [];
    for (const path of roots) {
      try {
        const guidanceText = await readFile(await safePath(workspace, path), 'utf8');
        guidance.push(`${path}\n${guidanceText.slice(0, 12_000)}`);
      } catch (error) {
        if (error.code !== 'ENOENT') throw error;
      }
    }
    const manifest = await readFile(join(workspace, 'package.json'), 'utf8');
    const runCheck = async (name) => {
      if (!allowChecks)
        return {
          error: 'Checks require the explicit host flag --allow-checks. Do not claim they passed.',
        };
      if (!checks.has(name)) throw new Error('Check denied.');
      if ((await readFile(join(workspace, 'package.json'), 'utf8')) !== manifest)
        throw new Error('Package manifest changed; refusing execution.');
      const start = Date.now();
      // Fixed commands only. No model text is interpolated into a shell command.
      const command = process.platform === 'win32' ? 'codex' : 'npm';
      const commandArgs =
        process.platform === 'win32'
          ? [
              '-c',
              'windows.sandbox=mxc',
              'sandbox',
              '--permission-profile',
              ':workspace',
              '--',
              'cmd.exe',
              '/d',
              '/c',
              'npm.cmd',
              'run',
              name,
            ]
          : ['run', name];
      let output,
        code = 0;
      try {
        const result = await exec(command, commandArgs, {
          cwd: workspace,
          env: {
            ...process.env,
            ...(process.platform === 'win32'
              ? {
                  PLAYWRIGHT_BROWSERS_PATH:
                    process.env.PLAYWRIGHT_BROWSERS_PATH ||
                    join(process.env.LOCALAPPDATA, 'ms-playwright'),
                }
              : {}),
          },
          timeout: 120_000,
          maxBuffer: 1_000_000,
          windowsHide: true,
        });
        output = result.stdout + result.stderr;
      } catch (error) {
        code = error.code ?? 1;
        output = (error.stdout || '') + (error.stderr || '') + String(error.message);
      }
      const result = {
        name,
        code,
        seconds: (Date.now() - start) / 1000,
        output: output.slice(-12_000),
      };
      record.checks.push(result);
      await save();
      return result;
    };
    const toolSpecs = [
      {
        name: 'list_files',
        description: 'List nonprivate repository files.',
        parameters: { type: 'object', properties: {}, additionalProperties: false },
      },
      {
        name: 'read_file',
        description: 'Read a relative project text file.',
        parameters: {
          type: 'object',
          properties: { path: { type: 'string' } },
          required: ['path'],
          additionalProperties: false,
        },
      },
      {
        name: 'write_file',
        description: 'Replace only an explicitly allowed task file with complete contents.',
        parameters: {
          type: 'object',
          properties: { path: { type: 'string' }, content: { type: 'string' } },
          required: ['path', 'content'],
          additionalProperties: false,
        },
      },
      {
        name: 'run_checks',
        description: 'Run one host-approved check.',
        parameters: {
          type: 'object',
          properties: { name: { type: 'string', enum: [...checks] } },
          required: ['name'],
          additionalProperties: false,
        },
      },
    ];
    const messages = [
      {
        role: 'system',
        content: `You are a local coding agent for MOMO. Obey repository instructions. Use tools, make a small real change only in allowed files, run checks and report actual evidence. No network, shell, installs, Git writes or cloud calls. Never claim unexecuted checks. Stop when done.\n${guidance.join('\n\n')}`,
      },
      { role: 'user', content: JSON.stringify(task) },
    ];
    let complete = false;
    for (let turn = 0; turn < 8; turn++) {
      record.toolTurns++;
      const response = await fetch(`${endpoint}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages,
          tools: toolSpecs.map((fn) => ({ type: 'function', function: fn })),
          stream: false,
          think: false,
          keep_alive: '60s',
          options: { num_ctx: 8192, num_predict: 1800, temperature: 0.1 },
        }),
        signal: AbortSignal.timeout(180_000),
      });
      if (!response.ok)
        throw new Error(
          `Local inference HTTP ${response.status}: ${(await response.text()).slice(0, 500)}`,
        );
      const reply = await response.json();
      if (!reply.message) throw new Error('Local provider returned no message.');
      messages.push(reply.message);
      record.tokensPerSecond =
        reply.eval_count && reply.eval_duration
          ? reply.eval_count / (reply.eval_duration / 1e9)
          : null;
      if (!reply.message.tool_calls?.length) {
        record.summary = reply.message.content;
        complete = true;
        break;
      }
      for (const call of reply.message.tool_calls.slice(0, 6)) {
        const fn = call.function;
        const input = typeof fn.arguments === 'string' ? JSON.parse(fn.arguments) : fn.arguments;
        let result;
        try {
          if (fn.name === 'list_files')
            result = (await git(workspace, ['ls-files']))
              .split('\n')
              .filter((file) => !blocked.test(file) && !secretName.test(file))
              .slice(0, 500);
          else if (fn.name === 'read_file') {
            const file = await safePath(workspace, input.path);
            if ((await lstat(file)).size > 80_000) throw new Error('File exceeds context limit.');
            result = await readFile(file, 'utf8');
          } else if (fn.name === 'write_file') {
            if (
              !writable.has(input.path) ||
              typeof input.content !== 'string' ||
              input.content.length > 80_000
            )
              throw new Error('Write outside explicit task scope.');
            const file = await safePath(workspace, input.path, true);
            await mkdir(dirname(file), { recursive: true });
            await writeFile(file, input.content, 'utf8');
            result = { written: input.path };
          } else if (fn.name === 'run_checks') result = await runCheck(input.name);
          else throw new Error('Unknown tool.');
        } catch (error) {
          result = { error: error.message };
        }
        record.tools.push({ name: fn.name, path: input?.path, result });
        messages.push({ role: 'tool', tool_name: fn.name, content: JSON.stringify(result) });
        await save();
      }
    }
    const changed = (await git(workspace, ['status', '--porcelain']))
      .split('\n')
      .filter((line) => line && !line.endsWith('.momo-ai.lock'));
    const verification = [];
    if (complete && changed.length)
      for (const name of requestedChecks) verification.push(await runCheck(name));
    if (
      complete &&
      writable.size === 0 &&
      requestedChecks.length > 0 &&
      requestedChecks.every((name) =>
        record.checks.some((check) => check.name === name && check.code === 0),
      )
    )
      record.status = 'verified-read-only';
    else if (
      complete &&
      changed.length &&
      verification.length &&
      verification.every((item) => item.code === 0)
    )
      record.status = 'verified-awaiting-diff-review';
    else
      await handoff(
        !complete
          ? 'Bounded local tool budget exhausted.'
          : !changed.length
            ? 'No actual code change produced.'
            : 'Required checks are missing, unauthorized, or failed.',
      );
  } catch (error) {
    await handoff(error.message);
    process.exitCode = 1;
  } finally {
    await writeFile(join(logDir, 'diff.patch'), await git(workspace, ['diff', '--no-ext-diff']));
    await save();
    await lock.close();
    const { unlink } = await import('node:fs/promises');
    await unlink(lockPath);
    console.log(
      JSON.stringify({
        id,
        status: record.status,
        reason: record.reason,
        logDir,
        remoteRequests: 0,
      }),
    );
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
