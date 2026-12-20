import ffmpeg from 'ffmpeg-static';
import { execFileSync } from 'node:child_process';
import { readdir, mkdir } from 'node:fs/promises';

await mkdir('qa/references', { recursive: true });
const files = (await readdir('referencias/privadas')).filter((name) => name.endsWith('.mp4'));
for (const [i, file] of files.entries()) {
  execFileSync(
    ffmpeg,
    [
      '-y',
      '-i',
      `referencias/privadas/${file}`,
      '-vf',
      'fps=1/3,scale=480:-1,tile=3x3',
      '-frames:v',
      '1',
      `qa/references/video-${i + 1}.jpg`,
    ],
    { stdio: 'ignore' },
  );
}
console.log('Local reference contact sheets created; excluded from Git.');
