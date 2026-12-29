import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { readFile, writeFile, open, unlink, realpath, lstat, mkdir } from 'node:fs/promises';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const exec = promisify(execFile);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const [contractName, workspaceArg] = process.argv.slice(2);
if (!/^[a-z0-9-]+$/.test(contractName || '') || !workspaceArg)
  throw Error('Usage: integrate.mjs <contract-name> <worktree>');
const workspace = await realpath(resolve(workspaceArg));
const git = async (cwd, args) => (await exec('git', args, { cwd, timeout: 15000 })).stdout.trim();
const contractPath = join(root, 'scripts/ai/contracts', contractName + '.json');
const bytes = await readFile(contractPath, 'utf8');
const contract = JSON.parse(bytes);
if (
  contract.risk !== 'pure-utility' ||
  !contract.files?.length ||
  contract.files.some((f) => !/^src\/utils\/[a-zA-Z0-9]+\.ts$/.test(f))
)
  throw Error('Only preapproved pure utilities can integrate automatically.');
if (workspace === root || !(await lstat(join(workspace, '.git'))).isFile())
  throw Error('Separate linked worktree required.');
if (await git(root, ['status', '--porcelain']))
  throw Error('Main has pending changes; nothing integrated.');
const base = await git(root, ['rev-parse', 'HEAD']);
if ((await git(workspace, ['rev-parse', 'HEAD'])) !== base)
  throw Error('Worktree base changed; re-review required.');
if (
  (await git(workspace, ['rev-parse', '--path-format=absolute', '--git-common-dir'])) !==
  (await git(root, ['rev-parse', '--path-format=absolute', '--git-common-dir']))
)
  throw Error('Foreign repository.');
const branch = await git(workspace, ['branch', '--show-current']);
if (!branch || ['main', 'master'].includes(branch)) throw Error('Task branch required.');
const logDir = join(root, 'qa/ai/integrations', Date.now().toString());
await mkdir(logDir, { recursive: true });
const lockPath = join(root, '.git', 'momo-integration.lock');
const lock = await open(lockPath, 'wx');
const report = {
  base,
  workspace,
  contract: contractName,
  checks: [],
  status: 'checking',
  remoteRequests: 0,
};
const digest = (s) => createHash('sha256').update(s).digest('hex');
try {
  const changed = (
    await exec('git', ['status', '--porcelain', '--untracked-files=all', '-z'], { cwd: workspace })
  ).stdout
    .split('\0')
    .filter(Boolean);
  if (
    !changed.length ||
    changed.some(
      (line) =>
        !contract.files.includes(line.slice(3)) ||
        ![' M', '??', 'A ', 'M '].includes(line.slice(0, 2)),
    )
  )
    throw Error('Changes outside contract, deletion, or rename.');
  const snapshots = new Map();
  for (const file of contract.files) {
    const path = join(workspace, file);
    if ((await lstat(path)).isSymbolicLink() || (await realpath(path)) !== path)
      throw Error('Linked utility denied.');
    const code = await readFile(path, 'utf8');
    if (
      code.length > 15000 ||
      /\b(import|require|eval|Function|process|globalThis|fetch|XMLHttpRequest|WebSocket|Worker|setTimeout|setInterval)\b/.test(
        code,
      )
    )
      throw Error('Utility contains side-effect capabilities; manual review required.');
    snapshots.set(file, digest(code));
  }
  const acceptance = join(root, 'scripts/ai/acceptance', contractName + '.mjs');
  const acceptanceHash = digest(await readFile(acceptance));
  const commands = [
    ...['typecheck', 'lint', 'test', 'build'].map((name) => [
      'cmd.exe',
      '/d',
      '/c',
      'npm.cmd',
      'run',
      name,
    ]),
    [process.execPath, '--experimental-strip-types', acceptance],
  ];
  for (const command of commands) {
    const started = Date.now();
    try {
      const result = await exec(
        'codex',
        [
          '-c',
          'windows.sandbox=mxc',
          'sandbox',
          '--permission-profile',
          ':workspace',
          '--',
          ...command,
        ],
        {
          cwd: workspace,
          timeout: 180000,
          maxBuffer: 2000000,
          windowsHide: true,
          env: {
            ...process.env,
            PLAYWRIGHT_BROWSERS_PATH:
              process.env.PLAYWRIGHT_BROWSERS_PATH ||
              join(process.env.LOCALAPPDATA, 'ms-playwright'),
          },
        },
      );
      report.checks.push({
        command,
        seconds: (Date.now() - started) / 1000,
        code: 0,
        output: result.stdout + result.stderr,
      });
    } catch (error) {
      report.checks.push({ command, code: error.code, output: error.stdout + error.stderr });
      throw Error('Verification failed; isolated changes preserved.', { cause: error });
    }
  }
  for (const [file, hash] of snapshots)
    if (digest(await readFile(join(workspace, file), 'utf8')) !== hash)
      throw Error('Files changed after validation.');
  if (
    digest(await readFile(acceptance)) !== acceptanceHash ||
    (await readFile(contractPath, 'utf8')) !== bytes
  )
    throw Error('Acceptance contract changed.');
  if (
    (await git(root, ['rev-parse', 'HEAD'])) !== base ||
    (await git(root, ['status', '--porcelain']))
  )
    throw Error('Main changed during checks.');
  const after = (
    await exec('git', ['status', '--porcelain', '--untracked-files=all', '-z'], { cwd: workspace })
  ).stdout
    .split('\0')
    .filter(Boolean);
  if (JSON.stringify(after) !== JSON.stringify(changed))
    throw Error('Check created unexpected files.');
  await git(workspace, ['diff', '--check']);
  await git(workspace, ['add', '--', ...contract.files]);
  await git(workspace, ['commit', '-m', `feat: ${contract.title}`]);
  const commit = await git(workspace, ['rev-parse', 'HEAD']);
  if (
    (await git(root, ['rev-parse', 'HEAD'])) !== base ||
    (await git(root, ['status', '--porcelain']))
  )
    throw Error('Main changed before integration; task commit preserved.');
  await git(root, ['merge', '--ff-only', commit]);
  report.commit = commit;
  report.status = 'integrated';
} catch (error) {
  report.status = 'needs-review';
  report.reason = error.message;
  process.exitCode = 1;
} finally {
  await writeFile(join(logDir, 'result.json'), JSON.stringify(report, null, 2));
  await lock.close();
  await unlink(lockPath);
  console.log(
    JSON.stringify({ status: report.status, commit: report.commit, reason: report.reason, logDir }),
  );
}
