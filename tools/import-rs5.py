"""Offline importer: python tools/import-rs5.py path/to/audi_rs5.glb

Requires numpy, scipy and Pillow. Source and CC BY 4.0: public/rs5/CREDITS.txt.
"""
from collections import defaultdict
from io import BytesIO
from pathlib import Path
import sys

import numpy as np
from PIL import Image
from import_panels import islands, load_glb, pack, split_panels

doc, binary, read = load_glb(sys.argv[1], '89c755c10637b7d9021f938e863e50ce2459ee3e03fb47892986cef4ed95d680')


def texture():
    view = doc['bufferViews'][doc['images'][doc['textures'][0]['source']]['bufferView']]
    start = view.get('byteOffset', 0)
    image = Image.open(BytesIO(binary[start:start+view['byteLength']]))
    return image.resize((1024, 1024), Image.Resampling.LANCZOS)


def register(points):
    # Fit the coupe body to the existing RS5 engine, running gear and hubs.
    x, y, z = points.T
    length = np.interp(z, [-545.5, -308.071, 332.593, 545.9], [2.452, 1.413, -1.413, -2.331])
    return np.column_stack((length, .33405+(y+82.5023)*.004389, x*.00433))


def rotate(n):
    return n[:, [2, 1, 0]] * [-1, 1, 1]


def classify(node, i, center):
    x, y, z = center
    side = 'L' if x > 0 else 'R'
    door = 'front'+side
    head, tail = 'head'+side, 'tail'+side
    if node == 2:
        if i == 0:
            return 'nose', 'paint'
        if i == 1:
            return 'bumper', 'paint'
        if i == 4:
            return 'hood', 'paint'
        if i in (5, 6, 15, 16):
            return door, 'paint'
        if i in (9, 14):
            return 'trunk', 'paint'
        if i in (12, 13):
            return 'mirror'+side, 'paint'
        if i in (17, 18):
            return head, 'trim'
        return 'shell', 'paint'
    if node == 31:
        return head, 'lens'
    if node == 0:
        if i == 7:
            return 'grille', 'liner'
        if i == 13:
            return 'roof', 'carbon'
        if i == 14:
            return 'aerial', 'paint'
        if i in (21, 24):
            return ('backlight', 'glass') if i == 21 else ('screen', 'windshield')
        if i in (74, 85, 86):
            return 'screen', 'trim'
        if i in (9, 10, 33, 34, 38, 108, 109):
            return 'roof', 'trim'
        if i in (40, 41):
            return door, 'trim'
        if i == 15:
            return 'trunk', 'carbon'
    if abs(x) > 176 and y > 40 and 84 < z < 185:
        return 'mirror'+side, 'detail'
    if 380 < z < 510 and y > -26 and abs(x) > 99:
        if node == 0 and i in (35, 36, 60, 61):
            return head, 'led'
        return head, 'detail'
    if z < -420 and y > 15 and abs(x) > 95:
        return tail, 'detail'
    if z > 365:
        return 'grille', 'detail'
    if z < -355:
        if y > -30:
            return 'trunk', 'detail'
        if node == 1 and abs(x) < 151:
            return None
        return 'diffuser', 'detail'
    if y > 47:
        return 'roof', 'trim'
    return 'shell', 'detail'


batches = defaultdict(list)
for node in (0, 1, 2, 31):
    mesh = doc['meshes'][node]['primitives'][0]
    pos = read(mesh['attributes']['POSITION'])
    normals = read(mesh['attributes']['NORMAL'])
    triangles = read(mesh['indices']).reshape(-1, 3)
    groups = defaultdict(list)
    for i, s in enumerate(islands(pos, triangles, weld=False)):
        faces = pos[triangles[s]]
        center = (faces.min((0, 1))+faces.max((0, 1)))/2
        if node == 0 and i == 20:
            # Retain the lower intake floor but not the duplicate underbody.
            groups['grille', 'liner'].append(s[faces[:, :, 2].max(axis=1) > 475])
            continue
        if node == 2 and i in (2, 3):
            x, y, z = pos.T
            belt = 58 - .044*z + .35*np.maximum(-z-338, 0)
            split_panels(pos, normals, triangles[s], y-belt, register, rotate, batches)
            continue
        if node == 0 and i in (31, 32):
            # A single span of glass crosses the B-pillar in this export.
            # Keep the fixed rear pane with the roof during door animation.
            front = 'front'+('L' if center[0] > 0 else 'R')
            split_panels(pos, normals, triangles[s], pos[:, 2]+100, register, rotate, batches,
                         (front, 'glass'), ('roof', 'glass'))
            continue
        if node == 2 and i in (4, 5, 6):
            # Add a dark inner skin to the donor's single-sided pressings.
            vertices, idx = np.unique(triangles[s], return_inverse=True)
            points = register(pos[vertices])
            if i == 4:
                key = 'hood'
                points[:, 1] -= .009
            else:
                key = 'front'+('L' if i == 5 else 'R')
                points[:, 2] -= np.sign(center[0])*.032
            batches[key, 'liner'].append((points, -rotate(normals[vertices]), idx.ravel()[::-1]))
        tag = classify(node, i, center)
        if tag:
            # One textured lens crosses the deck seam on each side. Follow
            # its tapered edge and interpolate UVs at the new vertices.
            if tag[0].startswith('tail') and np.min(np.abs(faces[:, :, 0])) < 100:
                height = .33405+(pos[:, 1]+82.5023)*.004389
                seam = np.abs(pos[:, 0])*.00433-(.56+.30*(height-.78))
                split_panels(pos, normals, triangles[s], seam, register, rotate, batches,
                             tag, tag+('hatch',), read(mesh['attributes']['TEXCOORD_0']))
                continue
            groups[tag].append(s)
    for tag, pieces in groups.items():
        vertices, idx = np.unique(triangles[np.concatenate(pieces)], return_inverse=True)
        item = register(pos[vertices]), rotate(normals[vertices]), idx.ravel()
        if tag[1] == 'detail':
            item += (read(mesh['attributes']['TEXCOORD_0'])[vertices],)
        batches[tag].append(item)

# Close the lower intake behind the donor's vertical strakes. Without its
# original engine-bay enclosure, a gap exposed the white studio backdrop.
span = np.linspace(-.538, .538, 29)
stations = [(.209, -2.307), (.206, -2.246), (.275, -2.246)]
for (a, x), (b, y) in zip(stations, stations[1:]):
    surface = np.array([[d + .27*z*z, h, z] for h, d in ((a, x), (b, y)) for z in span])
    normal = [0, 1, 0] if x != y else [-1, 0, 0]
    indices = [[i, i+1, i+29, i+29, i+1, i+30] for i in range(28)]
    batches['grille', 'liner'].append((surface, np.tile(normal, (58, 1)), np.ravel(indices)))

# The upload has no inner arch surfaces. Fit tub liners around the stock
# tire envelope to prevent daylight showing through the wheel wells.
for side in (-1, 1):
    for axle in (-1.413, 1.413):
        angle = np.linspace(-.31, np.pi+.31, 41)
        arc = np.column_stack((np.cos(angle), np.sin(angle), np.zeros_like(angle)))
        points = np.vstack([arc*.376+[axle, .334, side*z] for z in (.574, .825)])
        idx = [[j, j+1, j+41, j+41, j+1, j+42] for j in range(40)]
        batches['shell', 'liner'].append((points, -np.tile(arc, (2, 1)), np.ravel(idx)))

pack(Path(__file__).resolve().parents[1]/'public/rs5/geometry.dat', batches, {'detail': texture()})
