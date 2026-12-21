"""Optional, open illustrative surfaces. Never part of the underlying specimen."""
import igl
import igl.copyleft.cgal as cgal
import numpy as np


def torus(side, male):
    # Rounded lingual prominence along the premolar row.
    t = np.linspace(0, 2*np.pi, 20, endpoint=False)
    a = np.linspace(-np.pi/2, np.pi/2, 11)[1:-1]
    u = np.array([[np.cos(h)*np.cos(j), np.cos(h)*np.sin(j), np.sin(h)]
                  for h in a for j in t] + [[0,0,-1],[0,0,1]])
    from scipy.spatial import ConvexHull
    f = ConvexHull(u).simplices.copy()
    xyz = u @ np.array([[1.23,0,.9],[.4,1.28,.4],[-1.05,0,1.32]])
    xyz += [12.35,25.8,71.42] if male else [10.63,26.06,72.42]
    xyz[:, 0] *= side
    return xyz, f


def accessory(side):
    # Shorter accessory scroll between the superior turbinate and the
    # cribriform plate. The free lip turns back toward the lateral wall.
    import triangle
    profile = np.array([[.25,.66],[-.34,.54],[-.83,.16],[-1,-.59],
                        [-.87,-1.12],[-.55,-1.26],[-.43,-1.08],
                        [-.56,-.59],[-.49,-.22],[-.22,.04],[.25,.09]])
    n = len(profile)
    cap = triangle.triangulate(dict(vertices=profile,
        segments=np.array([[i,(i+1)%n] for i in range(n)])), 'pQ')['triangles'].astype(int)
    vertices, faces = [], []
    for k,t in enumerate(np.linspace(0, 1, 13)):
        width = .14 + .86*np.sin(t*np.pi)**.55
        for x,y in profile:
            vertices.append([side*(3.44+x*width), 101.97+.8*t+y*width, 43.0+t*5.35])
        if k:
            for i in range(n):
                a,b = (k-1)*n+i, (k-1)*n+(i+1)%n
                faces.extend([[a,b,b+n], [a,b+n,a+n]])
    faces.extend(cap[:, ::-1])
    faces.extend(cap+12*n)
    return np.array(vertices), np.array(faces)


def variant(bone, concha):
    # Use the exterior of the union only. This clips the optional relief
    # at its actual attachment and avoids a disc or a buried rear wall.
    v, f = bone.v, bone.f
    vertices, faces = [], []
    sides = (1,) if concha else (-1, 1)
    for side in sides:
        x,t = accessory(side) if concha else torus(side, bone.male)
        t = igl.bfs_orient(t.astype(np.int64))[0]
        if np.einsum('ij,ij->',x[t[:,0]],np.cross(x[t[:,1]],x[t[:,2]])) < 0:
            t = t[:, ::-1]
        faces.append(t+sum(map(len,vertices)))
        vertices.append(x)
    xyz, tris, source = cgal.mesh_boolean(v,f,np.vstack(vertices),np.vstack(faces),'union')
    xyz = ((xyz + bone.origin)*.001).astype('f').astype(float)
    assert igl.facet_components(tris)[0] == 1
    assert not len(cgal.remesh_self_intersections(xyz,tris,True)[2])
    # The two illustrations attach as topological discs.
    cut = tris[source>=len(f)]
    assert igl.facet_components(cut)[0] == len(sides)
    assert len(np.unique(cut))-len(igl.edges(cut))+len(cut) == len(sides)
    used, indices = np.unique(cut.ravel(), return_inverse=True)
    surface = xyz[used]
    id = bone.parts[0 if concha or bone.male else 9]['id']
    centre = xyz[cut].mean(1)
    tip = centre[np.abs(centre[:,0]).argmin()]
    code = bone.code + ('012' if concha else '013')
    bone.output['regions'][code] = dict(faces={id:[]},whole=False,
        note='Optional variant illustration fitted to the bone. Absent from the source specimen.',
        anchor=dict(partId=id,point=tip.tolist()),
        variant=dict(xyz=surface.ravel().round(9).tolist(),indices=indices.tolist()))
