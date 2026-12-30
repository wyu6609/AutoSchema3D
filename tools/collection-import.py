"""Extract stock visible Blender panels from local source files for pack-collection.mjs.

Use the Blender 5.1 Python module. Do not run scripts from the source files.
Factory wheels, brakes, engines and suspension are built by the operating rigs.
"""
from collections import defaultdict
from hashlib import sha256
from pathlib import Path
import json
import re
import struct
import sys

import bpy
import numpy as np
from mathutils.bvhtree import BVHTree

# Scene names and measurements in the author's native metres, using actual
# arch openings rather than the four common display wheels at +/-1.30 m.
# Front, front axle, rear axle, rear, half width, roof and clearance datum.
fits = {
    'chiron': ('Bugatti_Chiron', -2.30364, -1.3555, 1.3555, 2.25427, 1.02248, 1.09608, .116),
    'divo': ('Bugatti_Divo', -2.353, -1.3555, 1.3555, 2.268, 1.026, 1.094, .118),
    'durango': ('Dodge_Durango_Hellcat', -2.412, -1.520, 1.524, 2.696, .969, 1.571, .226),
    'ioniq5n': ('Hyundai_Ioniq_5_N', -2.369, -1.500, 1.500, 2.339, .968, 1.401, .146),
    'velostern': ('Hyundai_Veloster_N', -2.205, -1.325, 1.325, 2.051, .907, 1.219, .163),
    'sto': ('Lamborghini_Huracan_STO', -2.414, -1.310, 1.310, 2.136, .972, 1.086, .135),
    'gt63': ('Mercedes-Benz_AMG_GT_4-Door', -2.299, -1.416, 1.424, 2.575, .941, 1.216, .158),
    'wrx': ('Subaru_WRX', -2.347, -1.335, 1.335, 2.344, .914, 1.290, .166),
    'grgt': ('Toyota_GR_2026', -2.363, -1.365, 1.362, 2.468, 1.010, 1.074, .119),
    'gt86': ('Toyota_GT86', -2.111, -1.282, 1.285, 2.123, .883, 1.136, .171),
}
rear_doors = {'durango': 'LR', 'ioniq5n': 'LR', 'gt63': 'LR', 'wrx': 'LR', 'velostern': 'R'}


def classify(id, category, name, side):
    stem = name.partition('_')[0].lower()
    if id == 'chiron':
        # This scene puts the wipers and exposed W16 top in Engine. The
        # rear deck and retracted wing are two separate assemblies.
        if category == 'Engine':
            if stem.startswith('wiper'):
                return 'wipers'
            if name.startswith('enginebay_a_'):
                return 'engineCover'
        if category == 'Trunk' and stem == 'wing':
            return 'wing'
        if category == 'BumperF' and stem == 'trunkbay':
            return 'frunk'
        if category == 'SecondaryLights' and stem in ('glassctl','taillightc'):
            return 'stop' if 'brake' in name.lower() else 'tailBar'
    # The VB source stores the wipers and the trim below them in Engine.
    # Retain the original mounting points without importing the donor motor.
    if id == 'wrx' and category == 'Engine':
        if stem.startswith('wiper'):
            return 'wipers'
        # Keep the pivot backing, excluding the screw texture overlays.
        if stem == 'enginebay' and name.partition(' ')[2] in ('ID08_rubbertrim','ID14_backfacingGeo'):
            return 'cowl'
    if category in ('Engine', 'Wheels', 'Brakes', 'ControlArm', 'Chassis', 'Plate', 'Plates', 'plate'):
        return
    if category == 'Seats':
        if stem.startswith('parcel'):
            return 'shelf'
        return 'rearBench' if stem.startswith('rearseats') else 'seat'
    if category == 'Pillar' and not stem.startswith('pillartrim'):
        return 'rearview' if 'mirror' in stem else 'overhead'
    if category in ('Doors', 'Details'):
        if 'mirror' in stem:
            return 'mirror' + side
        if stem.startswith('speaker') and 'door' not in stem:
            return 'dash'
        row = 'rear' if re.search('[lr]r', stem) and side in rear_doors.get(id, '') else 'front'
        if 'card' in stem or 'speaker' in stem:
            return row + 'Card' + side
        return row + side
    if category == 'Windows':
        if stem in ('glassf', 'glassr', 'glasst'):
            return {'glassf': 'windshield', 'glassr': 'backlight', 'glasst': 'sunroof'}[stem]
        if stem.startswith(('glasslf', 'glassrf')):
            return 'frontPane' + side
        if stem.startswith(('glasslr', 'glassrr')) and side in rear_doors.get(id, ''):
            return 'rearPane' + side
        return 'quarter' + side
    if category == 'PrimaryLights':
        return 'head' + side
    if category == 'SecondaryLights':
        return 'stop' if 'chmsl' in stem or 'ctl' in stem or 'lightc' in stem else 'tail' + side
    if category == 'Platform':
        if 'gascap' in stem and id == 'ioniq5n':
            return 'port'
        return 'roof'
    if category == 'Dash' and ('steering' in stem or 'paddle' in stem):
        return 'wheel'
    if category == 'Floor' and 'pedal' in stem:
        return 'pedals'
    if category == 'Hood' and 'wiper' in stem:
        return 'wipers'
    return {'BumperF': 'nose', 'BumperR': 'bumper', 'Hood': 'hood', 'Trunk': 'lid',
            'Fenders': 'fender', 'SideSkirts': 'sill', 'Pillar': 'headlining',
            'Dash': 'dash', 'Gauges': 'dash', 'Floor': 'floor', 'CenterStack': 'console',
            'CenterConsole': 'console'}.get(category)


# Cabin collections use the same material names on several independent
# assemblies. Identify the surface before batching, including mirrored seats.
def cabin_finish(id, key, stem, mat):
    if stem.startswith('glassgauge') or (stem == 'nav' and mat in ('id14_glsclear','id13_glass_limotint')):
        return 'optic'
    if 'needle' in mat:
        return 'needle'
    if stem == 'gaugecluster':
        if id == 'chiron' and mat == 'int_gauges':
            return 'dial'
        if mat in ('id01_int_gauges','gauge_001','gaugepattern_mat','gaugebrown_mat','interiorgauge_mat'):
            return 'dial'
        if mat in ('digitalgauge','id02_digitalgauge','int_gauges','nav_screen','id27_digitalscreen') or (id == 'sto' and mat == 'plastic_smooth'):
            return 'cluster'
    if stem == 'gaugepod':
        if mat == '15_gauges':
            return 'dial'
        if mat == '18_digitalgauges':
            return 'cluster'
    if stem == 'dashstructure' and mat == 'digitalgauge':
        return 'cluster'
    if mat in ('nav_screen','19_nav','nav','id03_nav_screen') or (stem == 'nav' and mat == 'id27_digitalscreen'):
        return 'screen'
    if 'seatbelt_press' in mat or 'redplastic' in mat or 'plastic_seatbelt' in mat or mat == 'plastic_smooth_colored':
        return 'release'
    if 'stitch' in mat or 'piping' in mat:
        return 'thread'
    if re.search('chrome|polished|machined|metal_smooth|anodized|alum|silver|satin|brushed|dial_edge|screw|ziper',mat):
        return 'alloy' if 'black' not in mat else 'gunmetal'
    if 'carbon' in mat:
        return 'carbon'
    if 'metal' in mat or 'steel' in mat:
        return 'gunmetal'
    if ('belt' in mat and 'plastic' not in mat) or 'nylon' in mat:
        return 'webbing'
    if 'rubber' in mat:
        return 'rubber'
    if 'carpet' in mat or 'floorfabric' in mat:
        return 'carpet'
    if 'piano' in mat or 'gloss' in mat or 'glass' in mat or 'blackhole' in mat:
        return 'black'
    if 'symbol' in mat or 'needle' in stem:
        return 'legend'
    if key.startswith('seat') or key == 'rearBench':
        if mat in ('fabric_02','seatpattern','blue_fabric','id11_suede_001') or re.search('alcantara|suede|perforat',mat):
            return 'insert'
        if re.search('fabric|leather|cloth|upholstery',mat):
            return 'bolster'
    if re.search('alcantara|suede|fabric|leather|cloth|perforat',mat):
        return 'hide'
    return 'trim'


def seat_sections(groups, id, key, surface, faces, local_centres):
    # Use the centre plane between the left and right seats, never the
    # centroid of the entire Blender object. Seat foam, rails, switches,
    # belts and stitching all follow the same displaced seat.
    def add(label, mask):
        if mask.any():
            groups[label,surface].append(faces[mask].reshape(-1,6))

    left = local_centres[:,0] >= 0
    if key == 'rearBench':
        if id != 'durango':
            # The cushion, rear seatbacks and shared armrest form one unit.
            groups[key,surface].append(faces.reshape(-1,6))
            return
        # The Durango's two captain's chairs end at 1.34 m in the source.
        # Its third row starts at 1.37 m. The aisle separates row two.
        third = local_centres[:,1] > 1.35
        add('thirdRow', third)
        add('secondL', ~third & left)
        add('secondR', ~third & ~left)
    else:
        add('seatL',left)
        add('seatR',~left)


def finish(id, key, name):
    tag = name.lower()
    mat = tag.partition(' ')[2].split('|')[0]
    if id == 'chiron':
        if key == 'engineCover':
            if 'metal_ch1' in mat:
                return 'alloy'
            return 'gunmetal' if 'metal' in mat else 'carbon'
        if tag.startswith('bumperfbadge'):
            return 'badge'
        if mat == 'gls_colored' and key == 'bumper':
            return 'red'
        if mat == 'carpaint_secondary' or (key == 'bumper' and mat == 'carpaint'):
            return 'twoTone'
        if mat == 'mirrorcenter':
            return 'chrome'
        if key == 'frunk':
            if mat == 'metal_anodized':
                return 'carpet'
            if mat == 'metal_satin':
                return 'trim'
        if key == 'fender' and mat == 'chrome':
            return 'gunmetal'
        # The actual perforated intake and tail screens are called chrome
        # in the file, just like the polished horseshoe and side C-line.
        if tag.startswith(('grille_', 'bumperfdiamond_', 'bumperrdiamond_', 'fendershoneycomb_', 'bodycustom_alpha_')):
            return 'rubber'
        if key in ('headL','headR'):
            if tag.startswith('glass') or 'lense' in mat:
                return 'optic'
            if 'daytime' in mat:
                return 'led'
            if 'headlight' in mat or 'chrome' in mat:
                return 'chrome'
            return 'black'
        if key.startswith('tail') or key == 'stop':
            if 'reverse' in mat:
                return 'optic'
            if 'brake' in mat or 'gls' in mat or 'taillight' in mat:
                return 'red'
            return 'chrome' if mat == 'chrome' else 'black'
    if key in ('dash','wheel','console','pedals','floor','headlining','shelf','overhead','rearview','seat','rearBench') or 'Card' in key:
        return cabin_finish(id,key,tag.partition('_')[0],mat)
    if id == 'wrx' and key == 'windshield' and mat == 'blackglass':
        return 'black'  # Opaque ceramic border beneath the clear outer pane.
    if key == 'cowl':
        return 'rubber'
    if id == 'wrx' and key == 'wipers' and 'rivet' in mat:
        return 'gunmetal'
    if key in ('windshield', 'backlight', 'sunroof') or 'Pane' in key or key.startswith('quarter'):
        return 'window' if 'glass' in mat or 'gls' in mat or mat.isdigit() else 'trim'
    if key.startswith(('head', 'tail')) and key!='headlining' or key=='stop':
        back = not key.startswith('head')
        if 'clear' in mat or tag.startswith('glass') and not re.search('red|color',mat):
            return 'optic'
        if back and re.search('lights_smooth_ch1_(bl|tl)|red|lens|bulb|glass|gls|emiss|reflector|led',tag):
            return 'red'
        if not back and ('lights_smooth' in mat or 'gls_ch1' in mat):
            return 'led'
        if re.search('bulb|emiss|drl|led_|lens',tag):
            return 'led'
        if re.search('chrome|metal|silver|reflect',mat):
            return 'chrome'
        return 'black'
    if id in ('ioniq5n','velostern') and key.startswith('mirror') and 'carpaint' in mat:
        return 'black'
    if id == 'velostern':
        if 'carpaint_secondary' in mat:
            return 'black'
        if key in ('sill','bumper') and mat=='painted_metal_smooth':
            return 'accent'
    if id == 'ioniq5n' and key in ('sill','nose','bumper') and 'rubber_painted' in mat:
        return 'accent'
    if id == 'divo' and key in ('nose','roof') and mat=='painted_metal_smooth':
        return 'accent'
    if 'mirror' in mat or 'chrome' in mat or 'polished' in mat:
        return 'chrome'
    if 'carpaint' in mat and 'interior' not in mat:
        if 'secondary' in mat or 'livery' in mat or 'custom' in mat:
            return 'accent' if id in ('divo','sto','velostern','ioniq5n') else 'black'
        return 'paint'
    if re.search('badge|emblem|letter|script',tag):
        return 'chrome'
    if re.search('alcantara|suede|fabric|leather|cloth|carpet|upholstery',mat):
        return 'hide'
    if re.search('carbon|gloss|piano|blackglass|black_glass|window|glass|nav_',mat):
        return 'black'
    if re.search('silver|alum|alloy|brushed|bright|metallic|steel|satin',mat):
        return 'alloy'
    if re.search('stitch|belt_red|red_|_red|accent',mat):
        return 'accent'
    if re.search('rubber|mesh|grill|honeycomb',mat):
        return 'rubber'
    return 'trim'


def trim_tree(groups, key):
    # A local tree for each seat avoids baking a neighbour's shadow into
    # the cushion when the parts separate in the viewer.
    triangles = [p[:,:3] for (name,kind),parts in groups.items()
                 if name == key and kind != 'thread' for p in parts]
    points = np.vstack(triangles) / 12000
    return BVHTree.FromPolygons(points.tolist(), np.arange(len(points)).reshape(-1,3).tolist(),
                                all_triangles=True)


def upholstery_shading(tree, vertices, indices):
    # A short-range ambient occlusion bake defines bolsters, seams and the
    # gap between the seatback and cushion. No runtime raycasts or textures.
    points = vertices[:,:3] / 12000
    normal = vertices[:,3:] / 32767
    origins = (points + .002 * normal).tolist()
    total = np.zeros(len(points))
    weight = np.zeros(len(points))
    samples = 32
    for i in range(samples):
        z = 1 - (2*i+1) / samples
        radius = np.sqrt(1-z*z)
        angle = 2.39996323*i
        direction = (radius*np.cos(angle),radius*np.sin(angle),z)
        cosine = normal @ direction
        for j in np.flatnonzero(cosine > .04):
            hit = tree.ray_cast(origins[j],direction,.136)[3]
            weight[j] += cosine[j]
            if hit is not None:
                total[j] += cosine[j] * (1 - hit/.136)
    shade = total / np.maximum(weight,.01)
    # Smooth local sampling noise only among adjacent vertices of this fabric.
    corners = indices.reshape(-1,3)
    sums = np.bincount(corners.ravel(), np.roll(shade[corners],1,axis=1).ravel(), len(shade))
    shade = .72*shade + .28*sums / np.maximum(1,np.bincount(corners.ravel(),minlength=len(shade)))
    colors = np.full((len(shade),4),255,dtype='u1')
    colors[:,:3] = np.rint(255 * (1 - .78*shade[:,None])).astype('u1')
    return np.column_stack((vertices,colors.view('<i2')))


def wrx_cowl_faces(local, triangles):
    # Both source objects also contain engine-bay hardware. Select
    # whole connected islands in the cowl envelope (native metres), rejecting
    # anything that extends down the firewall or forward along the fenders.
    inside = (local[:,1] > -1.331) & (local[:,2] > .70)
    while True:
        corners = inside[triangles]
        keep = corners.all(axis=1)
        crossing = corners.any(axis=1) & ~keep
        if not crossing.any():
            return keep
        inside[triangles[crossing]] = False


def wrx_portrait(groups):
    # US 2024 cars have one 11.6-inch display. Retain the width, rake and
    # centre of the source stack. The old centre strip stands 4.3 mm proud.
    points = np.vstack(groups['console','screen'])[:,:3] / 12000
    top = points[points[:,1] == points[:,1].max()].mean(axis=0)
    bottom = points[points[:,1] == points[:,1].min()].mean(axis=0)
    up = top - bottom
    up[2] = 0
    up /= np.linalg.norm(up)
    normal = np.array([up[1],-up[0],0])
    centre = (top + bottom) / 2
    width = np.ptp(points[:,2])
    height = np.sqrt((11.6 * .0254)**2 - width**2)
    corners = np.array([[-1,1],[-1,-1],[1,-1],[1,1]])
    right = np.array([0,0,-1])
    def panel(w,h,depth):
        return centre + depth*normal + (corners * [w/2,h/2]) @ np.array([right,up])

    def quad(pts):
        n = np.cross(pts[1]-pts[0],pts[2]-pts[0])
        n /= np.linalg.norm(n)
        packed = np.column_stack((pts * 12000, np.tile(n * 32767,(4,1))))
        return np.rint(packed[[0,1,2,0,2,3]]).astype('<i2')

    glass = panel(width,height,.005)
    rim = panel(width+.005,height+.005,-.001)
    groups['console','screen'] = [quad(glass)]
    for i in range(4):
        groups['console','trim'].append(quad(np.array([glass[i],glass[i-1],rim[i-1],rim[i]])))


def extract(id, dims, src, dest):
    stem, a, b, c, d, half, roof, ground = fits[id]
    file = src / (stem + '_full_model.blend')
    bpy.ops.wm.open_mainfile(filepath=str(file), load_ui=False, use_scripts=False)
    groups = defaultdict(list)
    for obj in sorted(bpy.context.scene.objects, key=lambda o:o.name):
        if obj.type != 'MESH' or not obj.visible_get() or not obj.data.polygons:
            continue
        category = obj.users_collection[0].name.split()[0]
        mesh = obj.data
        pos = np.empty(3 * len(mesh.vertices), 'f')
        mesh.vertices.foreach_get('co', pos)
        matrix = np.array(obj.matrix_world)
        local = pos.reshape(-1, 3) @ matrix[:3, :3].T + matrix[:3, 3]
        key = classify(id, category, obj.name, 'L' if np.mean(local[:, 0]) >= 0 else 'R')
        # Texture-only decal planes become solid rectangles without the artwork.
        if not key or 'livery' in obj.name.partition('_')[0].lower():
            continue
        # The cockpit stays with its host body. Only the independent running
        # gear is replaced. A monotonic fit keeps the two arches concentric.
        verts = local[:, [1, 2, 0]].copy()
        verts[:, 0] = np.interp(verts[:, 0], [a,b,c,d],
                                [dims['front'], -dims['axis'], dims['axis'], dims['rear']])
        verts[:, 1] = verts[:, 1] * (dims['height'] - ground) / roof + ground
        verts[:, 2] *= dims['width'] / (2 * half)
        # Seat the Chiron underfloor vanes flush with the lower carbon
        # rocker edge. The unadjusted tabs hang 25 mm below the floor.
        if id == 'chiron' and key == 'sill' and obj.name.endswith(' plastic_mgl'):
            verts[:, 1] += .025
        mesh.calc_loop_triangles()
        tris = np.empty((len(mesh.loop_triangles), 3), np.int32)
        mesh.loop_triangles.foreach_get('loops', tris.ravel())
        if np.linalg.det(matrix[:3, :3]) < 0:
            tris = tris[:, ::-1]
        idx = np.empty(len(mesh.loops), np.int32)
        mesh.loops.foreach_get('vertex_index', idx)
        normal = np.empty((len(idx),3), 'f')
        mesh.corner_normals.foreach_get('vector', normal.ravel())
        normal = (normal @ np.linalg.inv(matrix[:3,:3]))[:,[1,2,0]]
        normal /= np.maximum(np.linalg.norm(normal, axis=1, keepdims=True), .0001)
        data = np.rint(np.column_stack((verts[idx] * 12000, normal * 32767)))
        assert np.abs(data).max() < 32768, (id, obj.name)
        surface = finish(id,key,obj.name)
        faces = data.astype('<i2')[tris]
        # Mirrored lamp islands sometimes share a single Blender object.
        # Keep both optical centres independent for beams and explosion.
        if key in ('seat','rearBench'):
            seat_sections(groups,id,key,surface,faces,local[idx[tris]].mean(axis=1))
        elif key == 'cowl':
            # The tray and arms remain fixed to the body when the hood opens.
            mask = wrx_cowl_faces(local,idx[tris])
            if mask.any():
                groups['wipers',surface].append(faces[mask].reshape(-1,6))
        elif key in ('headL','headR','tailL','tailR'):
            left = faces[:,:,2].mean(axis=1) >= 0
            for suffix, mask in (('L',left),('R',~left)):
                if mask.any():
                    groups[key[:-1]+suffix,surface].append(faces[mask].reshape(-1,6))
        else:
            groups[key,surface].append(faces.reshape(-1,6))
    if id == 'wrx':
        wrx_portrait(groups)
    lines, binary, trees = [], [], {}
    for (key, mat), parts in sorted(groups.items()):
        vertices, indices = np.unique(np.vstack(parts), axis=0, return_inverse=True)
        if mat in ('bolster','insert'):
            if key not in trees:
                trees[key] = trim_tree(groups,key)
            vertices = upholstery_shading(trees[key],vertices,indices)
        lines.append([key, mat, len(vertices), indices.size, vertices.strides[0]])
        binary.extend((vertices.tobytes(), indices.astype('<u4').tobytes()))
    meta = dict(sections=lines, source=sha256(file.read_bytes()).hexdigest())
    data = json.dumps(meta).encode()
    (dest / (id + '.raw')).write_bytes(struct.pack('<I',len(data))+data+b''.join(binary))
    print(id,len(lines),sum(v[3] for v in lines)//3,'triangles',flush=True)


if __name__ == '__main__':
    src, out, sizes = sys.argv[1:]
    for id, dims in json.loads(sizes).items():
        extract(id,dims,Path(src),Path(out))
