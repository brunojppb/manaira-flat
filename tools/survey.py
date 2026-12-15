"""Read the axis-aligned magicplan IFC4 export for Apt Manaíra. Units in metres."""
import json, re, sys
from pathlib import Path

lines = Path(sys.argv[1]).read_text()
entities = {int(i): text for i,text in re.findall(r'^#(\d+)=(.*);', lines, re.M)}
def refs(n):
    return list(map(int, re.findall(r'#(\d+)',entities[n])))
def numbers(n):
    return [round(float(v)/1000,4) for v in re.findall(r'-?\d+\.\d*',entities[n])]
def points(n):
    return [[numbers(i)[0],-numbers(i)[1]] for i in refs(n)]
def collect(kind):
    return [i for i,e in entities.items() if e.startswith('IFC'+kind+'(')]
def pair(kind):
    return dict(refs(i)[-2:] for i in collect(kind))

floor = points(46)[:-1]
fills = pair("RELFILLSELEMENT")
walls = []
for n in collect('WALL'):
    (x,z),(u,v) = points(n+1)
    vertical = abs(v-z)>abs(u-x)
    a,b,k = (z,v,(x+u)/2) if vertical else (x,u,(z+v)/2)
    edge = n in [82,137,260,314,368,575,650,671,767,821,863,1013,1034,1055,1076]
    wall = dict(id=n,vertical=vertical,k=round(k,3),a=min(a,b),b=max(a,b),edge=edge,openings=[])
    for link in collect('RELVOIDSELEMENT'):
        host,op = refs(link)[-2:]
        if host!=n: continue
        placement,shape = refs(op)[-2:]
        px,py,h = numbers(refs(refs(placement)[1])[0])
        w,height = numbers(refs(refs(refs(shape)[0])[1])[0])
        kind = 'opening' if op not in fills else 'window' if fills[op] in collect('WINDOW') else 'door'
        wall['openings'].append(dict(kind=kind,center=-py if vertical else px,width=w,height=height,sill=max(0,round(h-height/2,3))))
    walls.append(wall)
area=abs(sum(x*v-u*z for (x,z),(u,v) in zip(floor,floor[1:]+floor[:1])))/2
print(json.dumps(dict(floor=floor,area=round(area,2),height=numbers(94)[0],walls=walls),indent=2))
