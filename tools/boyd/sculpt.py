"""Bind-space sculpt in normalized coordinates. +Z points toward the nose."""
import json
import numpy as np
from PIL import Image


def ramp(x, a, b):
    t = np.clip((x-a)/(b-a), 0, 1)
    return t*t*(3-2*t)


def bell(x, center, width):
    return np.exp(-((x-center)/width)**2)


def sculpt(points):
    x, y, z = points.T
    side = np.abs(x)
    # Carry the ribs farther back without expanding the neck or collar.
    waist = bell(z, -.12, .21)*ramp(y, -.13, .07)
    rib = bell(z, .09, .23)*bell(y, .07, .15)
    X = x*(1+.194*waist+.046*rib)
    Y = y-.048*bell(z, -.107, .188)*bell(y, .07, .136)
    Z = z.copy()
    # Retain the joints and contact plane while rounding the lower limbs.
    fore = ramp(z, -.12, .15)
    shin = ramp(-y, .11, .27)*ramp(y, -.50, -.405)
    paw = ramp(-y, .40, .49)
    axis = np.sign(x)*(.155+.024*fore)
    X += (x-axis)*(.21*shin+.072*paw)
    Z += (z-(.39*fore-.48*(1-fore)))*(.104*shin+.047*paw)
    X += x*.052*bell(z, -.31, .128)*bell(y, .104, .14)
    # Smooth the bend past the dock, retain the tip taper.
    tail = ramp(-z, .52, .685)*ramp(y, -.04, .066)
    Y -= tail*(.018+.29*(-z-.6))
    X += x*tail*(.27-.19*ramp(-z, .78, .98))
    # Round brow and cheeks, shorten ear drop, broaden the nasal leather.
    face = ramp(z, .6, .78)*ramp(y, .12, .26)
    ear = ramp(side, .09, .14)*bell(z, .692, .101)*ramp(y, .16, .26)
    X += x*(face*(.021*bell(y, .405, .098)+.083*ramp(z, .896, .981))+.055*ear)
    Y += ear*(.475-y)*.32
    nose = ramp(z, .918, .98)
    # Keep the bridge level. Deepen the lower edge, dropping the tip
    # slightly below it and curving the wings back into the muzzle.
    Y += nose*(-.001+.21*(y-.339))
    Z -= nose*(.008+.004*ramp(side,.012,.029))
    Y -= .003*nose*bell(side,0,.009)*bell(y,.321,.011)
    # Reduce gape toward the front, preserve the jaw hinge.
    Y += ramp(z, .69, .885)*ramp(.323-y, 0, .123)*.042
    Z -= .024*bell(y,.254,.033)*bell(z,.91,.06)*bell(side,0,.043)
    eye = bell(side, .049, .032)*bell(z, .818, .042)*bell(y, .401, .029)
    Y += (y-.401)*.23*eye
    Z += .004*eye
    return np.column_stack((X,Y,Z))


def read(path):
    return np.fromfile(path,'<i2').reshape(-1,4)[:, :3]/32767


def write(path, values):
    raw = np.rint(np.clip(values,-1,1)*32767).astype('<i2')
    np.pad(raw,((0,0),(0,1))).tofile(path)
    return raw


p = read('8')
n = read('10')
# Inverse-transpose the smooth field's Jacobian, including at UV splits.
eps = .0001
J = np.stack([(sculpt(p+d)-sculpt(p-d))/(2*eps) for d in eps*np.eye(3)],axis=1)
normal = np.linalg.solve(J,n[..., None])[...,0]
write('10',normal/np.linalg.norm(normal,axis=1)[:,None])
raw = write('8',sculpt(p))
with open('bounds','w') as out:
    json.dump(dict(min=raw.min(0).tolist(),max=raw.max(0).tolist()),out)

# Paint the existing UV atlas. Preserve the deepest creases and nostrils.
rgb = np.asarray(Image.open('base.jpg'),dtype=np.float32)
v,u = np.mgrid[:2048,:2048]/2048
# Sample the atlas in the nose island. The central pad is warmer,
# the crease, wing margins and recessed nostrils remain very dark.
luma = rgb[:,:,0].copy()
nose = bell(u,.739,.016)*bell(v,.452,.041)
bridge = ramp(u,.723,.743)*ramp(.752-u,0,.006)
wing = ramp(abs(v-.452),.049,.032)
leather = ramp(108-luma,0,45)*ramp(luma,19,41)*wing
rgb += ((.43*nose+.57*bridge)*leather)[:,:,None]*[76,39,31]
rgb -= (nose*ramp(35-luma,0,18))[:,:,None]*[8,8,10]
# Transfer low-frequency anatomical masks through UV seams. Only fur receives
# directional grain. No source photograph or background pixels enter this bake.
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, zoom

uv = np.fromfile('9','<u2').reshape(-1,2)/65535
_, nearest = cKDTree(uv).query(np.stack((u[::4,::4],v[::4,::4]),axis=-1))
x,y,z = p[nearest].transpose(2,0,1)
ear = ramp(abs(x),.09,.14)*bell(z,.685,.105)*ramp(y,.16,.30)
bib = bell(z,.43,.24)*bell(y,.019,.25)*bell(x,0,.15)
cheeks = bell(z,.835,.091)*bell(y,.339,.071)
belly = ramp(-y,-.105,.11)*bell(z,-.05,.35)
saddle = ramp(y,.14,.32)*bell(z,-.12,.61)
mask = np.stack([14*bib+16*cheeks+10*belly-9*saddle-13*ear,
                 20*bib+21*cheeks+18*belly-6*saddle-28*ear,
                 27*bib+24*cheeks+24*belly-4*saddle-34*ear],axis=-1)
noise = np.random.default_rng(17).normal(size=u.shape).astype('f')
grain = gaussian_filter(noise,(.58,2.3))*11
fur = ramp(rgb[:,:,0],112,183)*ramp(rgb[:,:,0]-rgb[:,:,2],5,37)
rgb += (zoom(gaussian_filter(mask,(2,2,0)),(4,4,1),order=1)+grain[...,None])*fur[...,None]
Image.fromarray(np.clip(rgb,0,255).astype('uint8')).save('palette.jpg',quality=88)

# Localized relative shapes. Keep static muzzle, lips and mouth socket apart.
x,y,z = p.T
blink = ramp(abs(x),.015,.034)*ramp(abs(x),.092,.069)*ramp(z,.77,.803)*ramp(z,.873,.832)
blink *= ramp(abs(y-.401),.05,.019)
pant = ramp(z,.69,.875)*ramp(.33-y,.018,.108)
for name,dy,dz in [('Blink',(.401-y)*1.12*blink,.002*blink),
                   ('Pant',-.035*pant,.009*pant*bell(x,0,.033))]:
    data = write(name,np.column_stack((x*0,dy,dz)))
    with open(name+'.json','w') as out:
        json.dump(dict(min=data.min(0).tolist(),max=data.max(0).tolist()),out)
