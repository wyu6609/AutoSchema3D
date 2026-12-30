"""Offline importer: python tools/import-f90.py path/to/bmw_m5_cs_f90.glb

Requires numpy and scipy. Source attribution and license: public/f90/CREDITS.txt.
"""
from collections import defaultdict
from pathlib import Path
import sys

import numpy as np
from import_panels import islands, load_glb, pack, split_panels

doc, _, read = load_glb(sys.argv[1], '37e6fd985cde847c4a8c314eff6464de3f370eb513f92944fcb5753647be748d')


def classify(node, i, center):
    x, y, _ = center
    side = 'L' if y > 49.59545 else 'R'
    door = ('front' if x > 4.9 else 'rear') + side
    lamp = ('head' if x > 13 else 'tail') + side
    if node == 3:
        return 'roof', 'carbon'
    if node == 8:
        if i in (2, 4, 6):
            return 'shell', 'liner'
        if i == 3:
            return 'grille', 'trim'
        if i in (7, 8):
            return door, 'liner'
        if i == 9:
            return 'screen', 'trim'
    if node == 13:
        if i in (0, 5):
            return ('backlight' if i == 0 else 'screen'), 'trim'
        if 10 <= i <= 13:
            return 'shell', 'liner'
        if 14 <= i <= 17:
            return lamp, 'lens' if i < 16 else 'redLens'
    if node in (15, 16, 17, 58):
        return door, 'trim'
    if node in (19, 91):
        return 'grille', 'liner'
    if node == 38 and i >= 6:
        return None
    if node == 36 and i in (14, 15):
        return 'diffuser', 'trim'
    if node == 39 and i in (2, 3):
        return 'diffuser', 'brake'
    if node in (36, 38) and (x > 13 or x < -1.7):
        return lamp, 'trim' if node == 36 else ('lens' if x > 13 else 'redLens')
    if node == 37:
        return lamp, 'led'
    if node == 39:
        return ('backlight' if i == 4 else lamp), 'brake'
    if node == 52:
        if i in (0, 9, 10):
            return 'shell', 'liner'
        if i == 1:
            return 'diffuser', 'carbon'
        if i == 3:
            return 'trunk', 'trim'
        if i in (4, 5):
            return 'grille', 'trim'
        if 11 <= i <= 14:
            return 'shell', 'trim'
        if i == 15:
            return 'aerial', 'paint'
        if i in (16, 17, 23, 24, 26):
            return 'screen', 'trim'
        if i in (20, 21):
            return 'roof', 'trim'
    if node == 54 and i == 3:
        return 'shell', 'paint'
    if node == 55:
        if i < 2:
            return ('trunk' if i == 0 else 'hood'), 'paint'
        # The bonnet badge recess shares the paint mesh with the doors.
        if i == 19:
            return 'hood', 'paint'
        if i != 10:
            return door, 'paint'
    if node in (56, 59):
        if i == 2:
            return 'mirror' + side, 'carbon'
        if node == 56 and i < 2:
            return ('diffuser' if i == 0 else 'splitter'), 'carbon'
        if node == 59 and i == 1:
            return 'trunk', 'carbon'
        if node == 59 and i != 4:
            return 'hood', 'liner'
        return door, 'carbon'
    if node in (61, 68):
        if node == 68 or i in (2, 3):
            return 'mirror' + side, 'reflector'
        if i < 2:
            return lamp, 'trim'
    if node == 62:
        if i in (0, 1, 2, 4):
            return door, 'trim'
        if i in (3, 6, 7, 8, 9):
            return 'trunk', 'liner'
    if node == 82 and i >= 2:
        return lamp, 'brake'
    if node == 83 and x > 14:
        return 'grille', 'trim' if i == 1 else 'reflector'
    if node == 86 and x > 13:
        return lamp, 'reflector'
    if node == 99:
        if i < 2:
            return ('backlight', 'glass') if i == 0 else ('screen', 'windshield')
        return door, 'glass'


def register(p):
    # Calibrate to the existing 2.982 m wheelbase, overhangs and roof height.
    x, y, z = p.T
    longitudinal = np.interp(x, [-3.79, .50124, 11.9911, 15.464], [2.604, 1.491, -1.491, -2.379])
    return np.column_stack((longitudinal, .128+(z-.32)*(1.469-.128)/(5.543-.32),
                            (y-49.59545)*(.9515/3.66585)))


def rotate(normals):
    return normals[:, [0, 2, 1]] * [-1, 1, 1]


def intake_vanes():
    # The source used a flat grille insert. Recreate double vertical louvers
    # at the F90 kidney openings and a recessed lower radiator screen.
    for side in (-1, 1):
        yield -2.098, .355, side*.648, .012, .218, .33
        for i in range(7):
            for dz in (-.011, .011):
                z = .059+.055*i+dz
                edge = i in (0, 6)
                yield -2.329+.177*z*z, .61, side*z, .015, .145 if edge else .176, .007
    for j in range(6):
        yield -2.286, .22+j*.025, 0, .017, .006, .876
    for j in range(-17, 18):
        yield -2.283, .282, j*.024, .018, .129, .004


def box(x, y, z, dx, dy, dz):
    for axis in range(3):
        for sign in (-1, 1):
            normal = np.roll([sign, 0, 0], axis)
            corners = np.roll([[sign, -1, -1], [sign, 1, -1],
                               [sign, 1, 1], [sign, -1, 1]], axis, axis=1)
            points = np.array([x, y, z]) + corners*np.array([dx, dy, dz])*.5
            yield points, np.tile(normal, (4, 1)), np.array([0, 1, 2, 0, 2, 3])[::sign]


batches = defaultdict(list)
for sizes in intake_vanes():
    batches['grille', 'trim'].extend(box(*sizes))
for node in (3, 8, 13, 15, 16, 17, 19, 36, 37, 38, 39, 52, 54, 55, 56, 58, 59, 61, 62, 68, 82, 83, 86, 91, 99):
    mesh = doc['meshes'][doc['nodes'][node]['mesh']]['primitives'][0]
    pos = read(mesh['attributes']['POSITION'])
    normals = read(mesh['attributes']['NORMAL'])
    triangles = read(mesh['indices']).reshape(-1, 3)
    groups = defaultdict(list)
    for i, s in enumerate(islands(pos, triangles)):
        faces = pos[triangles[s]]
        if node == 54 and i == 0:
            x, _, z = pos.T
            belt = 3.735 - .037*(x-4) + .3*np.maximum(-x-.95, 0)
            split_panels(pos, normals, triangles[s], z-belt, register, rotate, batches)
            continue
        tag = classify(node, i, (faces.min((0, 1))+faces.max((0, 1)))/2)
        if tag:
            if tag[0].startswith('tail') and np.max(np.abs(register(faces.reshape(-1, 3))[:, 2])) < .59:
                tag += ('hatch',)
            groups[tag].append(s)
    for tag, pieces in groups.items():
        vertices, idx = np.unique(triangles[np.concatenate(pieces)], return_inverse=True)
        points = register(pos[vertices])
        normal = rotate(normals[vertices])
        batches[tag].append((points, normal, idx.ravel()))

pack(Path(__file__).resolve().parents[1]/'public/f90/geometry.dat', batches)
