"""Build the Walkspan Växjö snapshot. Run in a folder with the three source downloads."""
from pathlib import Path
import math, json, gzip
from collections import Counter
import networkx as nx
import shapely as sh
from shapely.ops import polygonize
from shapely.geometry import LineString,Polygon,Point,box
from pyproj import Transformer
import numpy as np
from scipy.spatial import cKDTree

# Use metres in SWEREF99 TM relative to the NW corner, north up.
transform = Transformer.from_crs(4326,3006,always_xy=True).transform
def point(p):
    x,y=transform(p['lon'],p['lat'])
    return round(x-483000,2),round(6309000-y,2)
def source(filename):
    data=json.loads(Path(filename).read_text())
    assert 'remark' not in data and data['elements']
    return data['elements'],data['osm3s']['timestamp_osm_base']
ways,roads_stamp=source("roadsa.json")
features,places_stamp=source("features.json")
wood,wood_stamp=source("forest.json")
features+=wood
green,grass_stamp=source('green.json')
features+=green
border=box(-400,-400,10400,10400)
def path(w):
    return [point(p) for p in w["geometry"]]
def enc(coords):
    return [round(x) for pt in coords for x in pt]
def rings(g):
    if g.is_empty:return []
    if g.geom_type=="Polygon":return [enc(h.coords) for h in [g.exterior,*g.interiors] if len(h.coords)>3]
    if hasattr(g,'geoms'):return sum((rings(p) for p in g.geoms),[])
    return []
def geom(w):
    if w['type']=='relation':
        return sh.unary_union(list(polygonize(LineString(path(m)) for m in w["members"] if m.get("geometry") and m["role"]=="outer"))).difference(sh.unary_union(list(polygonize(LineString(path(m)) for m in w["members"] if m.get("geometry") and m["role"]=="inner"))))
    return Polygon(path(w)).buffer(0)
lakes=[];housing=[];parks=[];rail=[];towns=[];poi={}
for w in features:
    tags=w['tags']
    if tags.get("place")=="suburb" and w['type']=='node':
        x,y=point(w)
        if 0<x<10000 and 0<y<10000:towns.append([tags["name"],round(x),round(y)])
    if tags.get("amenity") in ["school","library"] and (w.get("center") or 'lat' in w):
        poi[w["id"]]=point(w.get('center',w))
    if w['type']=='way' and 'geometry' not in w:continue
    if tags.get("railway")=="rail":
        line=LineString(path(w)).simplify(3).intersection(border)
        if line.geom_type=='LineString' and not line.is_empty:rail.append(enc(line.coords))
    if tags.get('natural') in ('water','wood') or tags.get('landuse') in ('forest','residential') or tags.get('landuse') in ('grass','meadow','recreation_ground','village_green','cemetery') or tags.get('leisure') in ('park','garden'):
        g=geom(w).intersection(border)
        if g.area<500:continue
        if tags.get("natural")=="water":lakes.append(g)
        elif tags.get("landuse")=='residential':housing.append(g)
        else:parks.append(g)
wet=sh.unary_union(lakes)
res=sh.unary_union(housing).difference(wet)
sh.prepare(res)
print('Mapped housing km²',res.area/1e6,'lakes',wet.area/1e6)
road=nx.Graph()
coords={}
for w in ways:
    t=w["tags"]
    if t.get('foot') in ('no','private','use_sidepath','customers') or t.get('area')=='yes':continue
    if t.get('foot') not in ('yes','designated','permissive'):
        if t.get("access") in ('private','no','agricultural','delivery','customers','permit','forestry') or t['highway'] in ('bridleway','primary','primary_link','cycleway'):continue
    if t.get('service')=='driveway' or t.get('sidewalk')=='no' and t['highway'] in ('secondary','tertiary'):continue
    kind=2 if t['highway'] in ('primary','secondary','tertiary','unclassified') else 1 if t['highway'] in ('residential','living_street','pedestrian') else 0
    prev=None
    for i,(x,y) in zip(w['nodes'],path(w)):
        if not (-400<x<10400 and -400<y<10400):
            prev=None
            continue
        coords[i]=(x,y)
        if prev is not None and i!=prev:road.add_edge(prev,i,length=math.dist(coords[prev],coords[i]),kind=kind)
        prev=i
print('Nodes',len(road))
road=road.subgraph(max(nx.connected_components(road),key=len)).copy()
# Keep turns, intersections and intermediate sample nodes. Every contracted link
# retains its original path length in decimetres even after geometry simplification.
for n in sorted(list(road)):
    if road.degree(n)!=2:continue
    u,v=road[n]
    if u==v or road.has_edge(u,v):continue
    a,b=road[n][u],road[n][v]
    d=a['length']+b['length']
    if d>72 or a["kind"]!=b["kind"] or d-math.dist(coords[u],coords[v])>.4:continue
    road.add_edge(u,v,length=d,kind=a["kind"])
    road.remove_node(n)
ids=sorted(road,key=lambda i:(int(coords[i][1]/200),coords[i][0],i))
index={v:i for i,v in enumerate(ids)}
points=np.array([coords[i] for i in ids])
links=sorted([min(index[u],index[v]),max(index[u],index[v]),max(1,round(attr['length']*10)),attr['kind']] for u,v,attr in road.edges.data())
print('Simplified graph',len(points),len(links))
tree=cKDTree(points)
def site(name,i):
    d,n=tree.query(poi[i])
    print(name,i,poi[i],round(d))
    return [name,int(n),i,round(d)]
branches=[site(*a) for a in [('Stadsbiblioteket',282852814),('Hovshaga',2316451797),('Teleborg',9420458761)]]
sites=[site(*a) for a in [('Öjaby',13015497832),('Bredvik',603530346),('Araby',4920956668),('Väster',13015517105),('Söder',58993924),('Hov',2443975210),('Norr',13015517108),('Öster',103437974),('Högstorp',13015517122),('Sandsbro',10784702),('Östra Lugnet',583367473),('Vikaholm',11559939068)]]
hints=set()
def hint(x,y):
    if 0<=x<10000 and 0<=y<10000:hints.add((int(x//100)*100+50,int(y//100)*100+50))
for w in features:
    if 'center' in w and w['tags'].get('building') in ('apartments','house','detached','semidetached_house','terrace','residential','dormitory'):hint(*point(w["center"]))
for u,v,kind in road.edges.data('kind'):
    if kind==1:
        hint(*coords[u])
        hint(*coords[v])
cells=[]
raw=json.loads(Path("pop.json").read_text())
assert raw['numberMatched']==raw['numberReturned']
for f in raw['features']:
    p=f['properties']
    assert p["referenstid"]=="20251231"
    key=p['rutid_scb']
    x,y=int(key[:6])-483000,6308000-int(key[6:])
    pop=p['beftotalt']
    if not (0<=x<10000 and 0<=y<10000 and pop>=100):continue
    mask=(points[:,0]>=x)&(points[:,0]<x+1000)&(points[:,1]>=y)&(points[:,1]<y+1000)
    local=np.flatnonzero(mask)
    if not len(local):print("Skipped",key,pop);continue
    grid=cKDTree(points[local])
    housing_points=[]
    for dx in range(50,1000,100):
        for dy in range(50,1000,100):
            if sh.contains_xy(res,x+dx,y+dy) or (x+dx,y+dy) in hints:housing_points.append((x+dx,y+dy))
    if not housing_points:
        print("No housing",key,pop)
        housing_points=[(x+500,y+500)]
    origins=local[grid.query(housing_points)[1]].tolist()
    center=int(local[grid.query((x+500,y+500))[1]])
    cells.append([x,y,pop,center,origins])
print('Population',sum(c[2] for c in cells),'in',len(cells),'cells',sum(len(c[4]) for c in cells),'samples')
data=dict(stamp=roads_stamp,places=places_stamp,nodes=enc(points),links=links,schools=sites,branches=branches,cells=sorted(cells),water=rings(wet.simplify(6)),parks=rings(sh.unary_union(parks).difference(wet).simplify(6)),land=rings(res.simplify(7)),rail=rail,names=towns)
compact=json.dumps(data,ensure_ascii=False,separators=(',',':')).encode()
Path('vaxjo.bin').write_bytes(gzip.compress(compact,9,mtime=0))
print(len(compact),Path('vaxjo.bin').stat().st_size)
