"""Independently open browser-generated packages with Python's ZIP reader."""
from pathlib import Path, PurePosixPath
import json, zipfile

repo=Path(__file__).resolve().parents[1]
folder=repo/'dist/zip-validation'
original=(repo/'skills/visual-style-workbench/assets/workbench/fusion-samples/13.jpg').read_bytes()
checks=[]
for name,count in [('all.zip',3),('approved.zip',1),('saved-note.zip',3),('retry.zip',3),('navigation.zip',3)]:
    with zipfile.ZipFile(folder/name) as z:
        assert z.testzip() is None
        names=z.namelist()
        assert len(names)==len(set(names))==count*2+2
        for info in z.infolist():
            assert info.flag_bits & 0x800
            p=PurePosixPath(info.filename)
            assert not p.is_absolute() and '..' not in p.parts and '\\' not in info.filename
            assert ':' not in info.filename and '<' not in info.filename
        m=json.loads(z.read('manifest.json'))
        assert m['project']['id']=='zip-project-a'
        assert len(m['images'])==count
        joined=''.join(z.read(n).decode('utf8') for n in names if n.endswith(('.txt','.json')))
        assert 'OTHER_PROJECT_SECRET' not in joined
        assert 'API_KEY' not in joined
        for r in m['images']:
            assert z.read(r['imageFile'])==original
            text=z.read(r['promptFile']).decode('utf8')
            assert r['imageFile'] in text
            assert r['review'] in text
            if not r['prompt']:
                assert '未记录实际生成提示词' in text
                assert '导入时项目简报（非实际生成提示词）：' in text
            if r['prompt']=='PROMPT_UNKNOWN': assert '来源未标注，请核对' in text
        if name=='approved.zip': assert all(r['review']=='可交付' for r in m['images'])
        if name=='saved-note.zip': assert 'LATEST_SAVED_NOTE' in joined
        if name=='retry.zip': assert 'RETRY_NOTE_SAVED' in joined
        checks.append(f'{name}: CRC, UTF8 paths, exact original bytes, project scope, prompt provenance and metadata passed')
print('\n'.join(checks))
(repo/'tests/zip-archive-validation.json').write_text(json.dumps({'status':'passed','checks':checks},ensure_ascii=False,indent=2),encoding='utf8')
