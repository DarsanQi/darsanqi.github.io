"""Export the evaluated Blender crown to the portfolio's compact, Y-up WebGL mesh."""

import struct
import sys
from pathlib import Path

import bpy
from mathutils import Vector


def quantize(vector):
    """Convert Blender's Z-up vector to three signed, normalized 16-bit values."""
    return tuple(round(max(-1, min(1, value)) * 32767)
                 for value in (vector.x, vector.z, -vector.y))


def encode(model):
    mesh = model.to_mesh()
    try:
        mesh.calc_loop_triangles()
        world = model.matrix_world
        positions = [world @ vertex.co for vertex in mesh.vertices]
        if not positions or not mesh.loop_triangles:
            raise ValueError('The crown has no renderable triangles.')
        lower = Vector([min(point[axis] for point in positions) for axis in range(3)])
        upper = Vector([max(point[axis] for point in positions) for axis in range(3)])
        center = (lower + upper) * 0.5
        radius = max(upper - lower) * 0.5
        normal_matrix = world.to_3x3().inverted().transposed()

        vertices = {}
        indices = []
        for triangle in mesh.loop_triangles:
            for corner in triangle.loops:
                vertex = mesh.loops[corner].vertex_index
                position = quantize((positions[vertex] - center) / radius)
                normal = quantize((normal_matrix @ mesh.corner_normals[corner].vector).normalized())
                # Keep normals split at the sharp edges of the two front hooks.
                key = (position, normal)
                indices.append(vertices.setdefault(key, len(vertices)))

        if len(vertices) > 65535:
            raise ValueError('The crown exceeds the viewer’s 16-bit index limit.')
        output = bytearray(struct.pack('<4sII', b'CRN1', len(vertices), len(indices)))
        for attribute in (0, 1):
            for entry in vertices:
                output.extend(struct.pack('<3h', *entry[attribute]))
        output.extend(struct.pack(f'<{len(indices)}H', *indices))
        return output
    finally:
        model.to_mesh_clear()


if __name__ == '__main__':
    output = Path(__file__).resolve().parents[2] / 'my-app/public/assets/crown/crown.bin'
    if '--' in sys.argv:
        output = Path(sys.argv[sys.argv.index('--') + 1])
    crown = bpy.context.scene.objects['Monkey King • geometric crown']
    evaluated = crown.evaluated_get(bpy.context.evaluated_depsgraph_get())
    output.write_bytes(encode(evaluated))
    print(f'Exported {output}')
