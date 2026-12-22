#!/usr/bin/env python3
"""Portable, offline catalog search, fusion drafts, trials and importable projects."""
import argparse
from collections import Counter
from datetime import datetime, timezone
import json
import os
from pathlib import Path
import re
import sys
import uuid

ROLE_MAP = {5: '构图', 6: '光线', 16: '材质', 17: '色彩', 18: '动态', 20: '质量', 21: '负面'}
EDITABLE_ROLES = ('主风格', '构图', '光线', '色彩', '材质')
RATIOS = ('16:9', '3:4', '1:1', '9:16', '3:2', '2:3')
PURPOSES = {'editorial':'内容封面','product':'商品展示','poster':'活动海报','knowledge':'知识卡片','infographic':'信息图','chart':'数据图表','article':'文章配图','avatar':'角色头像','space':'空间提案','oriental':'东方视觉','slides':'演示配图','invite':'邀请函'}
BLOCK = re.compile(r'^const DATA\s*=\s*\[\s*\n(.*?)^\s*\];', re.M | re.S)
GROUP = re.compile(r'\{\s*c:\s*("(?:[^"\\]|\\.)*"),\s*d:\s*("(?:[^"\\]|\\.)*"),\s*i:\s*`(.*?)`\s*\}', re.S)

def catalog(root):
    source = (root / 'index.html').read_text(encoding='utf-8-sig')
    block = BLOCK.search(source)
    if not block or GROUP.sub('', block[1]).strip(' \r\n\t,'):
        raise ValueError('目录中未找到可识别的 DATA；请提供完整工作台。')
    result = []
    for g, group in enumerate(GROUP.finditer(block[1])):
        for i, line in enumerate(group[3].strip().splitlines()):
            name, english, keywords = line.split('|', 2)
            item_id, role = f'{g}-{i}', ROLE_MAP.get(g, '主风格')
            image = root / 'thumbs' / (item_id + ('.gif' if role == '动态' else '.jpg'))
            result.append({'id':item_id,'name':name,'english':english,'keywords':keywords,'role':role,'category':json.loads(group[1]),'image':str(image.resolve()) if image.is_file() else None})
    if not result:
        raise ValueError('目录没有词条。')
    return result

def select(items, ids):
    lookup = {x['id']:x for x in items}
    missing = [i for i in ids if i not in lookup]
    if missing:
        raise ValueError('不存在的永久编号：' + ', '.join(missing))
    return [lookup[i] for i in dict.fromkeys(ids)]

def description(x):
    return x['english'] + (', ' + x['keywords'] if x['keywords'] else '')

def theme(value):
    value = value.strip()
    if not value or len(value) > 2000:
        raise ValueError('主题应为 1～2000 个字符。')
    return value

def fusion(items, subject, ratio):
    if not 2 <= len(items) <= 6:
        raise ValueError('自由融合需要 2～6 个不同词条。')
    if any(x['role'] == '动态' for x in items):
        raise ValueError('此命令编写静态图片稿；动态词请在视频工作流中使用。')
    primary = next((x for x in items if x['role']=='主风格'), None)
    lines = [f'制作一张图片。主题：{theme(subject)}。']
    if primary:
        lines.append(f'整体以{primary["name"]}为主基调，其余风格作为辅助表现。')
    lines.append('将以下特征融入同一幅画面：')
    for x in items:
        label = '避免出现' if x['role']=='负面' else x['role']
        lines.append(f'{label}：{x["name"]}（{description(x)}）。')
    lines += ['协调笔触、构图、光线、色彩和材质，保留主体和空间关系，不拆成多个画面或风格拼贴。',f'画幅 {ratio}。文字与标签按需要后期准确排版。']
    return '\n'.join(lines)

def slots(items):
    result = {}
    for x in items:
        if x['role'] not in EDITABLE_ROLES:
            raise ValueError(f'五类项目槽位不支持 {x["role"]}；原版词条库可继续使用该词条。')
        if x['role'] in result:
            raise ValueError(f'项目每个角色只能一项：{x["role"]}。多个主风格请用 fuse 命令或网页自由融合。')
        result[x['role']] = x['id']
    return result

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    bundled = Path(__file__).resolve().parents[1] / 'assets/workbench'
    parser.add_argument('--library', type=Path, default=Path(os.environ.get('VISUAL_STYLE_LIBRARY_ROOT',str(bundled))))
    sub = parser.add_subparsers(dest='command', required=True)
    sub.add_parser('stats')
    search = sub.add_parser('search')
    search.add_argument('--term', action='append', default=[])
    search.add_argument('--id', action='append', default=[])
    search.add_argument('--role', choices=(*EDITABLE_ROLES,'动态','质量','负面'))
    search.add_argument('--limit', type=int, default=12)
    mix = sub.add_parser('fuse')
    mix.add_argument('--ids', nargs='+', required=True)
    mix.add_argument('--theme', required=True)
    mix.add_argument('--ratio', choices=RATIOS, default='16:9')
    trials = sub.add_parser('trials')
    trials.add_argument('--candidates', nargs='+', required=True)
    trials.add_argument('--base', nargs='*', default=[])
    trials.add_argument('--theme', required=True)
    trials.add_argument('--ratio', choices=RATIOS, default='16:9')
    project = sub.add_parser('project')
    project.add_argument('--ids', nargs='+', required=True)
    project.add_argument('--scene', action='append', required=True)
    project.add_argument('--name', default='视觉方案')
    project.add_argument('--purpose', choices=PURPOSES, default='editorial')
    project.add_argument('--ratio', choices=RATIOS, default='16:9')
    project.add_argument('--brand', default='')
    project.add_argument('--colors', default='')
    project.add_argument('--rules', default='')
    project.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    try:
        items = catalog(args.library)
        if args.command=='stats':
            print(json.dumps({'total':len(items),'roles':dict(Counter(x['role'] for x in items)),'reference_files':sum(x['image'] is not None for x in items)},ensure_ascii=False,indent=2))
        elif args.command=='search':
            if not 1 <= args.limit <= 594:
                raise ValueError('--limit 应为 1～594。')
            candidates = select(items,args.id) if args.id else items
            if args.role:
                candidates = [x for x in candidates if x['role']==args.role]
            terms = [t.strip().casefold() for t in args.term if t.strip()]
            def score(x):
                text = ' '.join(str(x[k]) for k in ('name','english','keywords','category')).casefold()
                return sum(12 if t==x['id'] or t==x['name'].casefold() else 7 if t in x['name'].casefold() else 3 if t in text else 0 for t in terms)
            ranked = [(score(x),x) for x in candidates]
            ranked = sorted((pair for pair in ranked if pair[0] or not terms),key=lambda p:-p[0])
            print(json.dumps({'matches':len(ranked),'items':[x for _,x in ranked[:args.limit]]},ensure_ascii=False,indent=2))
        elif args.command=='fuse':
            print(fusion(select(items,args.ids),args.theme,args.ratio))
        elif args.command=='trials':
            candidates, base = select(items,args.candidates), select(items,args.base)
            if not 2 <= len(candidates) <= 3 or len({x['role'] for x in candidates})!=1:
                raise ValueError('试画需要 2～3 个同角色的不同候选。')
            role = candidates[0]['role']
            if role not in EDITABLE_ROLES or any(x['role']==role for x in base):
                raise ValueError('候选需属于五类角色，base 不可再包含该角色。')
            slots(base)
            print('同主题试画文字稿；固定主题、画幅与 base，只替换候选。请保持相同模型及可用的随机种子，实际图片尚未生成。\n')
            for i,x in enumerate(candidates):
                chosen = [x,*base]
                print(f'【{chr(65+i)} · {x["name"]} · {x["id"]}】')
                if len(chosen)>1:
                    print(fusion(chosen,args.theme,args.ratio))
                else:
                    print(f'主题：{theme(args.theme)}。\n{role}：{x["name"]}（{description(x)}）。\n画幅 {args.ratio}。')
                print()
        else:
            scenes = [theme(x) for x in args.scene]
            if len(scenes)>30 or sum(len(x)+1 for x in scenes)>6000:
                raise ValueError('最多 30 个场景，场景总长不超过 6000 字符。')
            if len(args.name)>100 or len(args.brand)>100 or len(args.colors)>200 or len(args.rules)>2000:
                raise ValueError('项目名/品牌最多100字符，配色200，固定要求2000。')
            p = {'id':str(uuid.uuid4()),'name':args.name,'template':args.purpose,'use':PURPOSES[args.purpose],'ratio':args.ratio,'model':'plain','slots':slots(select(items,args.ids)),'brand':{'name':args.brand,'colors':args.colors,'rules':args.rules},'delivery':{},'layout':'','avoid':'','scenes':'\n'.join(scenes),'overrides':{},'updated':datetime.now(timezone.utc).isoformat()}
            if args.output.exists():
                raise ValueError('输出文件已存在，请另选文件名以免覆盖。')
            args.output.parent.mkdir(parents=True,exist_ok=True)
            args.output.write_text(json.dumps({'format':'style-atelier','version':2,'projects':[p],'images':[]},ensure_ascii=False,indent=2),encoding='utf-8')
            print(json.dumps({'output':str(args.output.resolve()),'scenes':len(scenes),'images':0,'note':'文字方案；从方案库导入后继续编辑，未生成图片。'},ensure_ascii=False))
    except (OSError,ValueError) as exc:
        parser.exit(2,f'错误：{exc}\n')

if __name__=='__main__':
    if hasattr(sys.stdout,'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
        sys.stderr.reconfigure(encoding='utf-8')
    main()
