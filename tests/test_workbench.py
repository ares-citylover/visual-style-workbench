import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest

ROOT=Path(__file__).resolve().parents[1]
SKILL=ROOT/'skills/visual-style-workbench'
SCRIPT=SKILL/'scripts/workbench.py'

def run(*args,script=SCRIPT,success=True):
    env=dict(os.environ)
    env.pop('VISUAL_STYLE_LIBRARY_ROOT',None)
    p=subprocess.run([sys.executable,str(script),*args],capture_output=True,text=True,encoding='utf-8',env=env)
    if success and p.returncode:
        raise AssertionError(p.stderr)
    if not success and p.returncode==0:
        raise AssertionError('Unexpected success')
    return p

class WorkbenchTests(unittest.TestCase):
    def test_catalog_preserves_permanent_ids_and_images(self):
        result=json.loads(run('stats').stdout)
        self.assertEqual(result['total'],594)
        self.assertEqual(result['roles']['主风格'],446)
        self.assertEqual(result['reference_files'],594)
        result=json.loads(run('search','--id','4-3','--id','4-30').stdout)
        self.assertEqual({x['id'] for x in result['items']},{'4-3','4-30'})
        for x in result['items']:
            self.assertTrue(Path(x['image']).is_file())

    def test_search_and_invalid_ids(self):
        result=json.loads(run('search','--role','色彩','--term','暖').stdout)
        self.assertGreater(result['matches'],0)
        self.assertTrue(all(x['role']=='色彩' for x in result['items']))
        run('search','--id','999-999',success=False)
        run('search','--limit','0',success=False)

    def test_fusion_keeps_subject_and_features(self):
        p=run('fuse','--ids','4-3','17-8','--theme','窗边咖啡店 <文字>','--ratio','3:4')
        for fragment in ['窗边咖啡店 <文字>','纪实摄影','复古暖调','Documentary photography','amber, faded','3:4']:
            self.assertIn(fragment,p.stdout)
        run('fuse','--ids','4-3','4-3','--theme','主题',success=False)
        run('fuse','--ids','4-3','17-8','--theme','  ',success=False)
        run('fuse','--ids','4-3','4-6','14-1','5-25','6-12','17-8','16-13','--theme','主题',success=False)
        run('fuse','--ids','4-3','18-0','--theme','主题',success=False)

    def test_trials_change_one_role_and_preserve_base(self):
        p=run('trials','--candidates','4-3','4-6','--base','5-25','6-12','17-8','--theme','咖啡店')
        blocks=p.stdout.split('【')[1:]
        self.assertEqual(len(blocks),2)
        for block in blocks:
            for fragment in ['咖啡店','复古暖调','16:9']:
                self.assertIn(fragment,block)
        run('trials','--candidates','4-3','17-8','--theme','主题',success=False)
        run('trials','--candidates','4-3','4-6','--base','14-1','--theme','主题',success=False)

    def test_project_roundtrip_schema_and_no_overwrite(self):
        with tempfile.TemporaryDirectory(prefix='visual-workbench-test-') as temp:
            output=Path(temp)/'咖啡店.json'
            run('project','--ids','4-3','5-25','17-8','--scene','封面：核对账本','--scene','收尾：打开店门','--brand','示例咖啡店','--rules','右侧留白','--output',str(output))
            data=json.loads(output.read_text(encoding='utf-8'))
            self.assertEqual((data['format'],data['version']),('style-atelier',2))
            self.assertEqual(data['images'],[])
            p=data['projects'][0]
            self.assertEqual(p['slots'],{'主风格':'4-3','构图':'5-25','色彩':'17-8'})
            self.assertEqual(p['brand']['name'],'示例咖啡店')
            self.assertEqual(p['scenes'].splitlines(),['封面：核对账本','收尾：打开店门'])
            before=output.read_bytes()
            run('project','--ids','4-3','--scene','新主题','--output',str(output),success=False)
            self.assertEqual(output.read_bytes(),before)
            run('project','--ids','4-3','4-6','--scene','主题','--output',str(Path(temp)/'bad.json'),success=False)

    def test_skill_is_portable_without_original_library(self):
        # Copy a minimal fixture to a different path; default lookup must use bundled assets.
        with tempfile.TemporaryDirectory(prefix='visual skill relocation ') as temp:
            skill=Path(temp)/'visual-style-workbench'
            (skill/'scripts').mkdir(parents=True)
            assets=skill/'assets/workbench'
            (assets/'thumbs').mkdir(parents=True)
            shutil.copy2(SCRIPT,skill/'scripts/workbench.py')
            shutil.copy2(SKILL/'assets/workbench/index.html',assets/'index.html')
            shutil.copy2(SKILL/'assets/workbench/thumbs/4-3.jpg',assets/'thumbs/4-3.jpg')
            result=json.loads(run('search','--id','4-3',script=skill/'scripts/workbench.py').stdout)
            self.assertEqual(Path(result['items'][0]['image']),assets/'thumbs/4-3.jpg')

    def test_node_sources_parse(self):
        if not shutil.which('node'):
            self.skipTest('Node.js not installed')
        for source in (SKILL/'assets/workbench').iterdir():
            if source.suffix in {'.js','.mjs'}:
                p=subprocess.run(['node','--check',str(source)],capture_output=True,text=True,encoding='utf-8')
                self.assertEqual(p.returncode,0,p.stderr)

if __name__=='__main__':
    unittest.main()
