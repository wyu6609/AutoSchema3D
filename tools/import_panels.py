"""Offline GLB helpers for adapting indexed exterior geometry to the viewer."""
import gzip
import hashlib
import json
from pathlib import Path
import struct

import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components


def load_glb(filename, digest):
    # The node and island tables refer to specific GLB exports.
    source = Path(filename).read_bytes()
    if hashlib.sha256(source).hexdigest() != digest:
        raise SystemExit('Unexpected GLB. Check source model and version against CREDITS.txt.')
    size = struct.unpack_from('<I', source, 12)[0]
    doc = json.loads(source[20:20+size])
    binary = source[28+size:]

    def read(index):
        accessor = doc['accessors'][index]
        view = doc['bufferViews'][accessor['bufferView']]
        offset = accessor.get('byteOffset', 0) + view.get('byteOffset', 0)
        dtype = {5126: '<f4', 5125: '<u4', 5123: '<u2'}[accessor['componentType']]
        width = {'VEC2': 2, 'VEC3': 3, 'SCALAR': 1}[accessor['type']]
        count = accessor['count'] * width
        return np.frombuffer(binary, offset=offset, dtype=dtype, count=count).reshape(-1, width)

    return doc, binary, read


def islands(pos, triangles, weld=True):
    # Weld across hard normal seams only for connectivity, preserving the
    # artist's split normals and vertex indices in the exported geometry.
    points, faces = pos, triangles
    if weld:
        points, vertex = np.unique(np.round(pos*1e4).astype(np.int32), axis=0, return_inverse=True)
        faces = vertex.reshape(-1)[triangles]
    edges = (faces.ravel(), np.roll(faces, 1, axis=1).ravel())
    graph = coo_matrix((np.ones(faces.size), edges), shape=(len(points), len(points)))
    _, labels = connected_components(graph, directed=False)
    group = labels[faces[:, 0]]
    pieces = np.split(group.argsort(), np.cumsum(np.bincount(group))[:-1])
    return sorted((s for s in pieces if len(s)), key=lambda s: -len(s))


def split_panels(pos, normals, faces, distance, register, rotate, batches,
                 upper_key=('roof', 'paint'), lower_key=('shell', 'paint'), uv=None):
    """Separate a welded panel along a seam, sharing exact cut vertices."""
    upper = distance[faces] > 0
    both = upper.any(axis=1) & ~upper.all(axis=1)
    attributes = np.column_stack((pos, normals) if uv is None else (pos, normals, uv))
    for key, sign in [(upper_key, 1), (lower_key, -1)]:
        # Clip only triangles straddling the seam. Preserve all other indices.
        kept = faces[(distance[faces]*sign >= 0).all(axis=1)]
        vertices, idx = np.unique(kept, return_inverse=True)
        batch = [attributes[vertices]]
        indices = [idx.ravel()]
        count = len(vertices)
        for tri in faces[both]:
            polygon = []
            for a, b in zip(tri, np.roll(tri, -1)):
                if distance[a]*sign >= 0:
                    polygon.append(attributes[a])
                if distance[a]*distance[b] < 0:
                    f = distance[a]/(distance[a]-distance[b])
                    polygon.append(attributes[a]*(1-f)+attributes[b]*f)
            for k in range(2, len(polygon)):
                indices.append([count, count+k-1, count+k])
            batch.append(polygon)
            count += len(polygon)
        data = np.vstack(batch)
        normal = rotate(data[:, 3:6])
        normal /= np.maximum(np.linalg.norm(normal, axis=1, keepdims=True), .001)
        item = register(data[:, :3]), normal, np.concatenate(indices)
        if uv is not None:
            item += (data[:, 6:8],)
        batches[key].append(item)


def pack(output, batches, textures=None):
    textures = textures or {}
    # Indexed triangles. Quantize coordinates to 0.1 mm, use normalized signed
    # bytes for the normals and reserve an even boundary before each index array.
    table = []
    data = bytearray()
    for (part, material, *mount), batch in batches.items():
        points, normal, indices = zip(*(item[:3] for item in batch))
        count = sum(map(len, points))
        assert count < 65536
        offsets = np.cumsum([0] + list(map(len, points)))
        idx = np.concatenate([tri+off for tri, off in zip(indices, offsets)])
        table.append([part, material, count, len(idx)])
        data += np.rint(np.vstack(points)*10000).astype('<i2').tobytes()
        data += np.rint(np.vstack(normal)*127).astype('i1').tobytes()
        if len(data) % 2:
            data.append(0)
        data += idx.astype('<u2').tobytes()
        if len(batch[0]) == 4:
            uv = np.vstack([item[3] for item in batch])
            scale = min(16384, int(32767/np.max(np.abs(uv))))
            assert scale > 0
            table[-1].append(scale)
            data += np.rint(uv*scale).astype('<i2').tobytes()
        # A rear lamp is one selectable part, but only the inside section
        # rises with the trunk. Keep the optional mount after the UV scale.
        if mount:
            if len(table[-1]) == 4:
                table[-1].append(None)
            table[-1].extend(mount)
    images = []
    for name, image in textures.items():
        width, height = image.size
        images.append([name, width, height])
        data += image.convert('RGBA').tobytes()
    header = json.dumps([table, images], separators=(',', ':')).encode()
    header += b' ' * (len(header) % 2)
    output.write_bytes(gzip.compress(struct.pack('<I', len(header))+header+data, mtime=0))
    print(len(table), 'meshes,', sum(row[3] for row in table)//3, 'triangles,', output.stat().st_size, 'bytes')
