"""Generate relief and roof triangulations in projected metres."""
import subprocess,json,math,gzip,re
from pathlib import Path
import numpy as np
from scipy import ndimage
import mapbox_earcut as ear
import shapely as sh
from shapely.geometry import Polygon
from shapely.ops import polygonize
from pyproj import Transformer
from shapely.geometry import LineString
transform=Transformer.from_crs(4326,3006,always_xy=True).transform
def path(t):
    x,y=transform([p["lon"] for p in t["geometry"]],[p["lat"] for p in t["geometry"]])
    return list(zip(np.round(np.array(x)-483000),np.round(6309000-np.array(y))))
def save(filename,payload):
    b=gzip.compress(json.dumps(payload,separators=(',',':')).encode(),9,mtime=0)
    Path(filename+'.bin').write_bytes(b)
    print(filename,len(b))
subprocess.run("gdalwarp -q -overwrite -of ENVI -ot Float32 -r bilinear -te 482600 6298600 493400 6309400 -ts 270 270 -t_srs EPSG:3006 terrain.tif map.raw".split(),check=True)
z=np.fromfile('map.raw',dtype='<f4').reshape((270,270))
assert z.min()>100 and z.max()<400
z=ndimage.gaussian_filter(ndimage.percentile_filter(z,20,size=3),1.4)
print(z.min(),z.max())
save('relief',np.round(z*10).astype(int).ravel().tolist())
bs=json.loads(Path("buildings.json").read_text())['elements']
blocks=[]; count=0
def number(x):
    m=re.match(r"^([0-9]+(?:[.,][0-9]+)?)",str(x))
    return float(m[1].replace(",",".")) if m else 0
for w in bs:
    t=w['tags']
    if not t.get('building') or t.get('building') in ('roof','no','construction'):continue
    if w['type']=='relation':
        def glues(role):
            return sh.unary_union(list(polygonize(LineString(path(m)) for m in w["members"] if m.get('role')==role and m.get('geometry'))))
        g=glues('outer').difference(glues('inner'))
    else:
        if len(w['geometry'])<4:continue
        g=Polygon(path(w)).buffer(0)
    for poly in sh.get_parts(g):
        if poly.geom_type!="Polygon" or poly.area<27:continue
        x,y=poly.centroid.coords[0]
        if not (-380<x<10380 and -380<y<10380):continue
        poly=poly.simplify(1)
        if poly.is_empty or poly.geom_type!="Polygon":continue
        rings=[np.array(r.coords[:-1],dtype=np.float64) for r in [poly.exterior,*poly.interiors]]
        points=np.concatenate(rings)
        ends=np.cumsum([len(r) for r in rings],dtype=np.uint32)
        idx=ear.triangulate_float64(points,ends)
        if not len(idx):continue
        a=poly.area
        special={30749764:1,142537548:2,282852814:3,943526469:4}.get(w["id"],0)
        h=number(t.get('height')) or number(t.get('building:levels'))*3.1
        if h: count+=1
        else:
            h=3.1 if a<60 or t["building"] in ('garage','garages','shed') else 5.3 if a<240 else 11.6 if a<1400 else 9.0
            if (4490<x<5800 and 4470<y<5550 and a>=200) or t["building"]=='apartments':h=14
            if t['building']=='school':h=8
        if 3.2<h<16 and not number(t.get('height')) and not number(t.get('building:levels')):h*=.78+((w['id']*17)%47)/100
        if special:h=[0,17,14,11,19][special]
        blocks.append([round(x),round(y),round(min(h,90)*10),special,points.astype(int).ravel().tolist(),ends.tolist(),idx.tolist()])
blocks.sort(key=lambda t:(int(t[1]//400),int(t[0]//400),t[0],t[1]))
print(len(blocks),count)
save("buildings",blocks)
