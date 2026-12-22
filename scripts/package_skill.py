"""Create a self-contained .skill archive without caches or local exports."""
from pathlib import Path
import hashlib
import zipfile

root=Path(__file__).resolve().parents[1]
skill=root/'skills/visual-style-workbench'
output=root/'dist/visual-style-workbench.skill'
output.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(output,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as archive:
    for path in sorted(skill.rglob('*')):
        if path.is_file() and '__pycache__' not in path.parts and path.suffix not in {'.pyc','.pyo'}:
            archive.write(path,path.relative_to(skill.parent).as_posix())
with zipfile.ZipFile(output) as archive:
    assert archive.testzip() is None
print(f'{output.name}: {output.stat().st_size} bytes; sha256={hashlib.sha256(output.read_bytes()).hexdigest()}')
