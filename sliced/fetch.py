"""Download the inputs into sliced/data. Resumable: existing files are kept."""
import concurrent.futures, pathlib, subprocess

DATA = pathlib.Path(__file__).parent / 'data'
ARCHIVE = 'https://archive.org/download/'
SMP = 'https://raw.githubusercontent.com/ctzurcanu/smp/master/data/'


def get(url, path):
    if path.exists() and path.stat().st_size:
        return
    part = path.with_suffix(path.suffix + '.part')
    subprocess.run(['curl', '-sSfL', '--retry', '3', '-m', '90', '-o', str(part), url], check=True)
    part.rename(path)


jobs = [(SMP + n, DATA / 'smp' / n) for n in ('term.csv', 'jos_sliced_api.csv', 'README.md')]
for n in range(0, 8506, 5):
    jobs.append((f'{ARCHIVE}VhmHorizontalVkhVer1/{n:04d}.svg', DATA / 'vectors' / f'{n:04d}.svg'))
    jobs.append((f'{ARCHIVE}VhkHorizontalSegmented/{n:04d}.jpg', DATA / 'photos' / f'{n:04d}.jpg'))
for folder in ('smp', 'vectors', 'photos'):
    (DATA / folder).mkdir(parents=True, exist_ok=True)
with concurrent.futures.ThreadPoolExecutor(12) as pool:
    list(pool.map(lambda job: get(*job), jobs))
print(len(jobs), 'files present')
