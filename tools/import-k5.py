"""Bake the 2025 K5 exterior. Run from the repository root with a GLB argument."""
import sys
from collections import defaultdict
from pathlib import Path

import numpy as np
from scipy.spatial.transform import Rotation

from import_panels import load_glb, pack

doc, _, read = load_glb(sys.argv[1], 'b9c318ea49495819ff0ff6503d7d169c5bc8058b2aea421ebe1d0938f7ebd380')
batches = defaultdict(list)
panels = {}


def assign(start, key, materials):
    for i, finish in enumerate(materials.split()):
        panels[start+2*i] = key, finish


assign(18, 'shell', 'paint')
assign(20, 'roof', 'panorama')
assign(22, 'shell', 'trim')
assign(24, 'hood', 'alloy paint trim')
assign(30, 'trunk', 'alloy alloy trim brake led led brake paint trim')
assign(48, 'tail', 'brake')
assign(50, 'splitter', 'trim paint amber')
assign(56, 'diffuser', 'trim paint trim red trim')
for start, side in ((68, 'L'), (106, 'R')):
    assign(start, 'front'+side, 'alloy alloy liner trim alloy liner amber glass paint trim')
    assign(start+20, 'rear'+side, 'alloy alloy liner trim alloy liner glass paint trim')
assign(152, 'head', 'alloy amber')
assign(156, 'tail', 'red')
assign(158, 'head', 'trim')
assign(160, 'grille', 'trim')
assign(162, 'head', 'led led')
assign(174, 'tail', 'brake brake')
assign(210, 'tail', 'brake')
assign(225, 'shell', 'glass glass')
assign(229, 'screen', 'windshield')
assign(231, 'backlight', 'glass')


def bake(primitive, transform, key, finish):
    attr = primitive['attributes']
    basis = transform[:3, :3]
    x, y, z = (read(attr['POSITION']) @ basis.T + transform[:3, 3]).T
    # Match both wheel hubs and the GT's unequal front and rear overhangs.
    src = [-2.443, -1.483, 1.337, 2.497]
    dst = [-2.36982, -1.42494, 1.42494, 2.53492]
    longitudinal = np.interp(z, src, dst)
    points = np.column_stack((longitudinal, .3393+(y+.0915)*1.03, -x*.9855))
    scales = (np.diff(dst)/np.diff(src))[np.digitize(z, src[1:3])]
    nx, ny, nz = (read(attr['NORMAL']) @ np.linalg.inv(basis)).T
    normals = np.column_stack((nz/scales, ny/1.03, -nx/.9855))
    normals /= np.maximum(np.linalg.norm(normals, axis=1, keepdims=True), 1e-9)
    faces = read(primitive['indices']).reshape(-1, 3)
    if np.linalg.det(basis) < 0:
        faces = faces[:, ::-1]
    if key not in ('head', 'tail'):
        batches[key, finish].append((points, normals, faces.ravel()))
        return
    left = x[faces].mean(axis=1) < 0
    for side, selected in (('L', left), ('R', ~left)):
        if selected.any():
            indices, local = np.unique(faces[selected], return_inverse=True)
            batches[key+side, finish].append((points[indices], normals[indices], local.ravel()))


def visit(index, parent):
    node = doc['nodes'][index]
    if 'matrix' in node:
        local = np.array(node['matrix']).reshape(4, 4).T
    else:
        local = np.eye(4)
        rotation = Rotation.from_quat(node.get('rotation', [0, 0, 0, 1]))
        local[:3, :3] = rotation.as_matrix() @ np.diag(node.get('scale', [1]*3))
        local[:3, 3] = node.get('translation', [0]*3)
    world = parent @ local
    if index in panels:
        for primitive in doc['meshes'][node['mesh']]['primitives']:
            bake(primitive, world, *panels[index])
    for child in node.get('children', []):
        visit(child, world)


for root in doc['scenes'][doc.get('scene', 0)]['nodes']:
    visit(root, np.eye(4))
pack(Path('public/k5/geometry.dat'), batches)
