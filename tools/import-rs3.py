"""Offline importer: python tools/import-rs3.py path/to/2023_audi_rs3_sedan_performance.glb

Requires numpy, scipy and Pillow. See public/rs3/CREDITS.txt (CC BY-NC-SA 4.0).
"""
from collections import defaultdict
from io import BytesIO
from pathlib import Path
import sys

import numpy as np
from PIL import Image
from import_panels import islands, load_glb, pack, split_panels

doc, binary, read = load_glb(sys.argv[1], '75f0ce0e5ce743c61023c25edc8549c3cd946add6dc87c1341e0e4d11528754b')


def image(index):
    source = doc['textures'][index]['source']
    view = doc['bufferViews'][doc['images'][source]['bufferView']]
    start = view.get('byteOffset', 0)
    return Image.open(BytesIO(binary[start:start+view['byteLength']]))


def register(points):
    # Front and rear wheel bones lie at +1.360 and -1.276 in mesh space.
    # Use the viewer's stock hubs and body envelope as the registration jig.
    x, y, z = points.T
    length = np.interp(z, [-2.269, -1.276, 1.36, 2.272], [2.3125, 1.3155, -1.3155, -2.2295])
    return np.column_stack((length, .321 + (y-.3053)*1.014, x))


def rotate(n):
    return n[:, [2, 1, 0]] * [-1, 1, 1]


def classify(node, i, center):
    x, y, z = center
    side = 'L' if x > 0 else 'R'
    door = ('front' if z > -.23 else 'rear') + side
    lamp = ('head' if z > 0 else 'tail') + side
    if node == 17:
        return 'grille', 'mesh'
    if node == 20:
        if i == 1:
            return 'bumper', 'paint'
        if i in (2, 3, 26):
            return 'nose', 'paint'
        # The two deck corners and front window frames all have 168
        # faces. Separate by station to avoid relying on equal-size order.
        if i in (4, 14, 25) or (28 <= i <= 31 and z < -1.6):
            return 'trunk', 'paint'
        if i == 11:
            return 'hood', 'paint'
        if i in (5, 6, 12, 13, 23, 24) or abs(z) > 1.16:
            return 'shell', 'paint'
        return door, 'paint'
    if node == 21:
        if abs(x) > .9:
            return 'mirror'+side, 'light'
        if i in (59, 60):
            return 'trunk', 'light'
        if i == 40:
            return 'backlight', 'red'
        if z < 0 and y < .55:
            return 'bumper', 'red'
        if z < 0:
            return lamp, 'red' if i in (6, 7, 10, 11, 22, 23) else 'light'
        return lamp, 'led' if i in (0, 1, 26, 27) else 'light'
    if node == 24:
        return 'diffuser', 'honeycomb'
    if node == 26:
        if z > 2 or (z < -2 and y > .55):
            return ('grille' if z > 0 else 'trunk'), 'badge'
    if node == 27:
        if i == 11:
            return 'aerial', 'paint'
        if i == 43:
            return 'backlight', 'trim'
        if i == 20:  # The carpeted trunk well stays attached to the floor.
            return 'shell', 'liner'
        if i in (8, 55, 56) or (1 < z < 1.24 and y > .82):
            return 'screen', 'trim'
        if i in (2, 3, 50, 51, 82, 83) or (abs(x) > .9 and y > .85):
            return 'mirror'+side, 'trim'
        if i in (14, 15, 18, 19, 25, 26, 33, 34, 35, 36, 39, 40, 53, 54):
            return door, 'trim'
        if abs(z) > 2.1 and abs(x) < .115 and 87 <= i <= 94:
            return ('grille' if z > 0 else 'trunk'), 'alloy'
        if z > 1.6:
            return 'grille', 'trim'
        if z < -1.6:
            if y > .56:
                return 'trunk', 'trim'
            # Omit the engine donor's exhausts. AutoSchema3D has stock tips.
            if i not in (7, 9, 16, 17, 61):
                return 'diffuser', 'trim'
        if z > -1.52 and abs(x) > .6:
            if y > 1.04 and z < -1.02:
                return 'roof', 'trim'
            if y > .26 and -1.02 < z < .81:
                return door, 'trim'
            return 'shell', 'trim'
    if node == 30:
        if i in (2, 3):
            return 'mirror'+side, 'lens'
        if i in (4, 5):
            return 'trunk', 'lens'
        return lamp, 'lens'
    if node == 31:
        if i == 0:
            return 'screen', 'windshield'
        if i in (1, 6):
            return 'backlight', 'glass'
        if i in (7, 8):
            return 'roof', 'glass'
        if abs(x) > .5:
            return door, 'glass'
    if node == 32:
        return ('bumper' if i >= 4 else lamp), 'redLens'
    if node == 33:
        if i == 0:
            return 'shell', 'liner'
        if i == 1:
            return 'hood', 'liner'
        if i == 6:
            return 'grille', 'liner'
        if 7 <= i <= 14:
            return lamp, 'liner'
    if node == 34:
        return ('grille' if z > 0 else 'diffuser'), 'honeycomb'
    if node == 36:
        return lamp, 'trim'
    if node == 37 and i in (2, 3, 4, 5):
        return door, 'liner'


batches = defaultdict(list)
textures = {key: image(i) for key, i in [('mesh', 6), ('light', 10), ('badge', 18), ('honeycomb', 23)]}
# Use silver rather than charcoal lettering on the dark plate.
plate = np.array(textures['badge'].convert('RGBA'))
grey = np.ptp(plate[:, :, :3], axis=2) < 24
plate[grey, :3] = 238
textures['plate'] = Image.fromarray(plate)
for node in (17, 20, 21, 24, 26, 27, 30, 31, 32, 33, 34, 36, 37):
    mesh = doc['meshes'][node]['primitives'][0]
    pos = read(mesh['attributes']['POSITION'])
    normals = read(mesh['attributes']['NORMAL'])
    triangles = read(mesh['indices']).reshape(-1, 3)

    groups = defaultdict(list)
    # The painted doors already have hard seams in the original index buffer.
    for i, s in enumerate(islands(pos, triangles, weld=node != 20)):
        faces = pos[triangles[s]]
        if node == 20 and i == 0:
            x, y, z = pos.T
            belt = .947 - .036*z + .26*np.maximum(-z-1.44, 0)
            split_panels(pos, normals, triangles[s], y-belt, register, rotate, batches)
            continue
        if node == 26 and i in (10, 15):
            # Repeat the donor's rear RS 3 script on its blank front plate.
            vertices, idx = np.unique(triangles[s], return_inverse=True)
            x, y, _ = pos[vertices].T
            height, side = .423 + (y-.706)*2.8, (.409-x)*2.8
            depth = -2.226+.16*side**2+.078*(height-.423)
            plate = np.column_stack((depth, height, side))
            uv = read(mesh['attributes']['TEXCOORD_0'])[vertices]
            batches['grille', 'plate'].append((plate, np.tile([-1, 0, 0], (len(x), 1)), idx.ravel(), uv))
        tag = classify(node, i, (faces.min((0, 1))+faces.max((0, 1)))/2)
        if tag:
            if tag[0].startswith('tail') and np.max(np.abs(faces[:, :, 0])) < .59:
                tag += ('hatch',)
            groups[tag].append(s)
    for tag, pieces in groups.items():
        vertices, idx = np.unique(triangles[np.concatenate(pieces)], return_inverse=True)
        item = register(pos[vertices]), rotate(normals[vertices]), idx.ravel()
        if tag[1] in textures:
            item += (read(mesh['attributes']['TEXCOORD_0'])[vertices],)
        batches[tag].append(item)

pack(Path(__file__).resolve().parents[1]/'public/rs3/geometry.dat', batches, textures)
