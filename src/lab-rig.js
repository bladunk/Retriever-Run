import * as T from 'three'
import { createPawPlanting } from './paw-planting.js'
import { collarBuckle, tintFieldPattern, tintLabradorCoat } from './kennel-material.js'
import { createWorkingBandana } from './working-bandana.js'
import { createWorkingVest } from './working-vest.js'
import { masterHunter } from './master-hunter.js'
import { disposeModel } from './model-disposal.js'

const oneTurn = Math.PI * 2
const up = new T.Vector3(0, 1, 0)

const pitchAxis = new T.Vector3(1, 0, 0)
const bankAxis = new T.Vector3(0, 0, 1)

export function createLabradorRig(gltf, breed = 'lab', createPickup) {
  const root = gltf.scene
  root.updateMatrixWorld(true)
  const bounds = new T.Box3().setFromObject(root, true)
  const floor = bounds.min.y
  const scale = 1.51 / (bounds.max.y - floor)

  const meshes = []
  const dressMesh = []
  const restSpaces = []
  root.traverse((node) => {
    if (!node.isSkinnedMesh) return
    node.frustumCulled = false
    meshes.push(node)
    // Meshopt folds the uniform position dequantization into inverse bind
    // matrices. Recover the baked bind coordinates once for both garments
    // and coat details so fitting remains independent of the animated pose.
    if (breed === 'boyd' && node.morphTargetDictionary?.Blink != null)
      node.material.defines = { ...node.material.defines, BOYD_SCULPT: 1 }
    node.geometry.computeBoundingBox()
    const encoded = node.geometry.boundingBox
    const scale = (bounds.max.z - bounds.min.z) / (encoded.max.z - encoded.min.z)
    const offset = bounds.getCenter(new T.Vector3()).addScaledVector(encoded.getCenter(new T.Vector3()), -scale)
    const rest = new T.Matrix4().makeScale(scale, scale, scale).setPosition(offset)
    restSpaces.push(rest)
    dressMesh.push(tintLabradorCoat(node.material, rest, breed))
  })
  // Only recolour materials owned by this dog. Never tint the pickup pool
  // in the mouth. Restore the exact equipped palette before any kit change.
  const palette = new Map()
  function remember(node) {
    if (node === mouth) return
    if (node.material?.color) palette.set(node.material,node.material.color.clone())
    for (const child of node.children) remember(child)
  }
  function illuminate(shade) {
    for (const [material,base] of palette) {
      material.color.setRGB(base.r*(1-.43*shade),base.g*(1-.32*shade),base.b*(1-.16*shade))
    }
  }
  // Only the 17B asset carries these shapes. The released rigs skip them.
  const faceMesh = breed === 'boyd' && meshes.find(mesh =>
    mesh.morphTargetDictionary?.Blink != null && mesh.morphTargetDictionary?.Pant != null)
  let dressVest
  const planting = createPawPlanting(root, meshes)
  const mixer = new T.AnimationMixer(root)
  root.scale.setScalar(scale)
  root.rotation.y = Math.PI
  const animations = {}
  for (const clip of gltf.animations) {
    const action = mixer.clipAction(clip)
    action.play()
    action.paused = true
    animations[clip.name] = action
  }
  const head = root.getObjectByName('Head')
  const neck = root.getObjectByName('Neck1')
  const mouth = new T.Group()
  const face = head.getWorldQuaternion(new T.Quaternion()).invert().multiply(root.getWorldQuaternion(new T.Quaternion()))
  const headPitch = pitchAxis.clone().applyQuaternion(face)
  mouth.position.copy(head.worldToLocal(root.localToWorld(new T.Vector3(0, 2.17,
    breed === 'pointer' ? 2.57 : breed === 'boyd' ? 2.46 : 2.37))))
  mouth.quaternion.copy(face)
  head.add(mouth)
  const carry = createPickup ? ['mallard', 'pheasant'].map(species => {
    const bird = createPickup(mouth, species)
    bird.position.set(0, -.10, .05)
    bird.scale.setScalar(.97)
    bird.visible = false
    return [species, bird]
  }) : []
  const secondaryMotion = ['Ear2L', 'Ear2R', 'Tail4', 'Back', 'Torso2', 'Tail2'].map(name => {
    const bone = root.getObjectByName(name)
    return { bone, base: bone.quaternion.clone() }
  })
  // Rotate each shoulder in the dog's sagittal plane. The four bind
  // orientations are mirrored, so a shared local axis would splay the legs.
  const shoulders = ['FrontShoulderL','FrontShoulderR','BackShoulderL','BackShoulderR'].map(name => {
    const bone = root.getObjectByName(name)
    const parent = bone.parent.getWorldQuaternion(new T.Quaternion()).invert()
    const axis = pitchAxis.clone().applyQuaternion(root.getWorldQuaternion(new T.Quaternion())).applyQuaternion(parent)
    secondaryMotion.push({ bone, base: bone.quaternion.clone() })
    // The imported paw vertices are weighted to independent IK targets.
    // Express one metre of backward travel in their parent space once.
    const target = root.getObjectByName('IK' + name.replace('Shoulder', 'Leg'))
    const origin = target.parent.worldToLocal(root.localToWorld(new T.Vector3()))
    const backward = target.parent.worldToLocal(root.localToWorld(new T.Vector3(0, 0, -1 / scale))).sub(origin)
    return { bone, axis, target, backward }
  })
  const collarMaterial = new T.MeshStandardMaterial({ color: 0x61442d, roughness: .70 })
  const dressCollar = tintFieldPattern(collarMaterial)
  const strap = new T.LatheGeometry([
    new T.Vector2(.374,-.044), new T.Vector2(.393,-.044), new T.Vector2(.406,-.032),
    new T.Vector2(.406,.032), new T.Vector2(.394,.044), new T.Vector2(.374,.044), new T.Vector2(.374,-.044),
  ], 36)
  const collar = new T.Mesh(strap, collarMaterial)
  collar.position.set(0, .20, .002)
  collar.scale.z = 1.065
  if (breed === 'pointer') collar.scale.multiplyScalar(.92)
  neck.add(collar)
  const brass = new T.MeshStandardMaterial({ color: 0xbb9755, roughness: .48, metalness: .45 })
  const tag = new T.Mesh(new T.CylinderGeometry(.097, .097, .027, 10), brass)
  tag.rotation.x = Math.PI / 2
  tag.position.set(.34, .13, .252)
  neck.add(tag)
  const buckle = collarBuckle(brass)
  neck.add(buckle)
  const signature = breed === 'boyd' ? createSignatureCollar(neck) : undefined
  const ring = new T.Mesh(new T.TorusGeometry(.051, .009, 7, 16), brass)
  ring.position.set(.326, .127, .272)
  ring.rotation.y = .74
  neck.add(ring)
  const thread = new T.MeshStandardMaterial({ color: 0xc6a47b, roughness: .92 })
  const stitches = new T.InstancedMesh(new T.BoxGeometry(.024,.004,.003), thread, 68)
  const stitch = new T.Object3D()
  for (let index = 0; index < stitches.count; index++) {
    const around = (index % 34) * oneTurn / 34
    stitch.position.set(Math.sin(around)*.407, index < 34 ? -.027 : .027, Math.cos(around)*.407)
    stitch.rotation.y = around
    stitch.updateMatrix()
    stitches.setMatrixAt(index, stitch.matrix)
  }
  collar.add(stitches)
  const bandana = createWorkingBandana(root, neck, breed, collarMaterial)

  const body = root.getObjectByName('Body')
  let air = 0
  let idle = 1
  let groundCorrection = 0
  let compression = 0
  let landingOffset = 0
  let earFollow = 0
  let banking = 0
  let sit = 0
  const lean = new T.Quaternion()
  const headPose = head.quaternion.clone()
  const bodyPose = body.quaternion.clone()
  const bodyPosition = body.position.clone()
  const restingFloor = Math.max(0, -floor * scale)
  const weights = [1, 0, 0, 0]
  function action(clip, phase, weight) {
    clip.time = clip.getClip().duration * Math.min(.9995, Math.max(0, phase))
    clip.setEffectiveWeight(weight)
  }

  return {
    root,
    dispose() {
      // Pickup art comes from the trail's shared pool.
      mouth.removeFromParent()
      disposeModel({ root, mix: mixer })
    },
    appearance(gear) {
      illuminate(0)
      palette.clear()
      collarMaterial.color.setHex(gear.collar.color)
      dressCollar(gear.collar)
      bandana.appearance(gear.collar)
      const wearingSignature = gear.collar.id === masterHunter.signature
      if (signature) signature.visible = wearingSignature
      collar.visible = !wearingSignature
      const dressedCollar = !wearingSignature && !gear.collar.bandana
      collar.scale.y = gear.collar.buckle ? 1.12 : .96
      stitches.visible = dressedCollar
      thread.color.copy(collarMaterial.color).lerp(brass.color, .46)
      buckle.visible = dressedCollar && Boolean(gear.collar.buckle)
      ring.visible = dressedCollar
      tag.visible = dressedCollar && !buckle.visible
      for (const dress of dressMesh) dress(gear.coat)
      if (gear.vest.color !== null) dressVest ??= meshes.map((mesh, index) => createWorkingVest(mesh, restSpaces[index]))
      for (const dress of dressVest ?? []) dress(gear.vest)
      remember(root)
    },
    reset() {
      air = groundCorrection = landingOffset = compression = earFollow = banking = sit = 0
      idle = 0
    },
    pose({ cover = 0, direct = 0, dt, time, stride, airborne, jumpPhase, sliding, idle: resting, turn, landing, ground, wet = 0,
      lateralSpeed = 0, retrieve, sinceRetrieve = Infinity, gait = 'idle', sit: sitting = false, kennel = false, speed = 11 }) {
      illuminate(kennel || resting ? 0 : cover*(.39+.61*direct))
      const blend = -Math.expm1(-15 * dt)
      idle += (Number(resting) - idle) * blend
      air += (Number(airborne) - air) * -Math.expm1(-34 * dt)
      sit += (Number(kennel && sitting && resting) - sit) * -Math.expm1(-5.5 * dt)
      const low = T.MathUtils.smoothstep(sliding,0,1)
      compression = Math.max(landing, compression * Math.exp(-18 * dt))
      const grounded = (1 - idle) * (1 - air)
      banking += (T.MathUtils.clamp(turn * .025 + lateralSpeed * .010, -.16, .16) * (1 - .45 * low) - banking) * blend
      weights[0] = idle
      weights[1] = grounded * (1 - low)
      weights[2] = (1 - idle) * air
      weights[3] = grounded * low

      if (faceMesh) {
        const { Blink, Pant } = faceMesh.morphTargetDictionary
        const phase = (time + .25 * Math.sin(.89 * time)) % 4.7
        faceMesh.morphTargetInfluences[Blink] = 1 - T.MathUtils.smoothstep(Math.abs(phase - 2), .014, .118)
        faceMesh.morphTargetInfluences[Pant] = retrieve && sinceRetrieve < 1.43 ? .75 :
          (.51 + .28 * Math.sin(12 * time)) * (1 - .68 * idle) * (1 - low)
      }
      const alert = idle * (.13 + (.34 - .22 * sit) * Math.max(0, Math.sin(time * .40)))
      const phase = stride / oneTurn
      const effort = T.MathUtils.clamp((speed - 11) / 9, 0, 1)
      const gather = Math.sin(stride - 1.1)
      const breath = idle * Math.sin(time * 2.13 + .23 * Math.sin(time * .36))
      const driving = grounded * (1 - low)
      const walk = gait === 'walk' ? idle : 0
      action(animations.Idle, time / animations.Idle.getClip().duration % 1, Math.max(0, weights[0] - alert - walk))
      action(animations.Alert, time / animations.Alert.getClip().duration % 1, Math.max(0, alert - walk))
      action(animations.Walk, time / animations.Walk.getClip().duration % 1, walk)
      // The source jump ends with both wrists folded. Extend into the
      // leading forepaw pose on descent, then hand back to the live stride.
      const brace = weights[2] * T.MathUtils.smoothstep(jumpPhase, .63, .97)
      const recovery = Math.min(weights[1] * .28, compression * .24)
      // Compress the two support windows and linger through full extension.
      // The phase derivative remains positive, even at maximum effort.
      const cycle = phase + .013 * Math.sin(2 * stride - 1.63) - (.022 + .014 * effort) * Math.sin(stride + .52)
      if (airborne) landingOffset = (cycle - .07 + 1.5) % 1 - .5
      const contactPhase = airborne && brace > 0 ? .07 : cycle - landingOffset * compression
      action(animations.Gallop, (contactPhase + 1) % 1, weights[1] - recovery + brace)
      action(animations.Land, 1 - Math.min(.97, compression), recovery)
      action(animations.Fail, .1, 0)
      action(animations.Jump, jumpPhase, weights[2] - brace)
      action(animations.Low, .58, weights[3])
      // Restore the blended layer before applying the next procedural adjustment.
      planting.restore()
      head.quaternion.copy(headPose)
      body.quaternion.copy(bodyPose)
      body.position.copy(bodyPosition)
      for (const { bone, base } of secondaryMotion) bone.quaternion.copy(base)
      mixer.update(0)
      for (const { bone, base } of secondaryMotion) base.copy(bone.quaternion)
      planting.remember()
      headPose.copy(head.quaternion)
      bodyPose.copy(body.quaternion)
      bodyPosition.copy(body.position)

      // The outer player group stays at terrain plus jump height. Only skeletal
      // joints lower into the crouch, and the rig child may receive upward support.
      body.position.y += breath * .012 - low * .88 - compression * .092 - .47 * sit
      const takeoff = Math.sin(2 * Math.PI * jumpPhase)
      const jumpPitch = -.18 * air * takeoff
      // Load the legs during the first airborne frames, never before input.
      body.position.y -= .10 * air * Math.sin(Math.PI * Math.min(1, jumpPhase * 6))
      // Stabilize the muzzle against the shoulder pitch. The tail lags the
      // pelvis and counterbalances turns without displacing the actor.
      const gaitNod = Math.sin(stride * 2 - .96) * grounded * (1 - low) * .014
        - (.018 + .015 * effort) * gather * driving
      body.quaternion.premultiply(lean.setFromAxisAngle(pitchAxis, low * .105 + jumpPitch - .26 * sit + (.028 + .026 * effort) * gather * driving))
      body.quaternion.premultiply(lean.setFromAxisAngle(bankAxis, banking))
      head.quaternion.multiply(lean.setFromAxisAngle(up, -turn * .10 + idle * (.073 * Math.sin(time * .71) +
          (kennel ? .102 * Math.sin(time * .23 + .6) : 0))))
      if (resting && (kennel || breed === 'boyd'))
        head.quaternion.multiply(lean.setFromAxisAngle(bankAxis, .050 * Math.sin(time * .54) * idle))
      head.quaternion.multiply(lean.setFromAxisAngle(pitchAxis, compression * .072 - .076 * air * takeoff - .055 * low + gaitNod + .13 * sit - .021 * breath))
      const reaching = !resting && sinceRetrieve < .31 ? Math.sin(Math.PI * Math.max(0, sinceRetrieve) / .31) : 0
      head.quaternion.multiply(lean.setFromAxisAngle(headPitch, reaching * .28 * (1 - .82 * Math.max(low, air))))
      for (const [species, bird] of carry) {
        bird.visible = !resting && retrieve === species && sinceRetrieve >= .16 && sinceRetrieve < 1.43
        if (bird.visible) {
          bird.rotation.set(.08, .22, -.28 + .07 * Math.sin(stride - .8))
          bird.scale.setScalar(.97 * Math.min(1, (sinceRetrieve - .16) * 16, (1.43 - sinceRetrieve) * 7))
        }
      }
      const activeEars = (1 - idle) * (1 - .82 * low)
      const earRoll = activeEars * (.113 * Math.sin(stride * 2 - .79) + .047 * Math.sin(stride - .33)
        + .064 * air + compression * .093)
      earFollow += (earRoll - earFollow) * -Math.expm1(-23 * dt)
      // The outside ear trails the head. Opposed settling on touchdown
      // separates left/right motion without translating the actor.
      const turnFold = banking * .42 + activeEars * (.023 * Math.sin(stride * 2 - 1.18) + .042*compression)
      secondaryMotion[0].bone.quaternion.multiply(lean.setFromAxisAngle(pitchAxis,
        earFollow + turnFold + activeEars*.038*Math.sin(stride-.43) + idle * .021 * Math.sin(time * 2.1)))
      secondaryMotion[1].bone.quaternion.multiply(lean.setFromAxisAngle(pitchAxis,
        earFollow - turnFold + activeEars*.036*Math.sin(stride-.79) - idle * .022 * Math.sin(time * 1.6)))
      const tailSway = idle * (.08 + .055 * Math.sin(time * .93)) * Math.sin(time * 3.2) + grounded * (1 - low) *
        ((.110 + .051 * effort) * Math.sin(stride - 1.18) - .73 * banking + .044*Math.sin(time*3.8))
      secondaryMotion[2].bone.quaternion.multiply(lean.setFromAxisAngle(up, tailSway))
      secondaryMotion[3].bone.quaternion.multiply(lean.setFromAxisAngle(pitchAxis,
        driving * (.086 + .038 * effort) * Math.sin(stride + .18) - .073 * air * takeoff - sit * .14))
      secondaryMotion[4].bone.quaternion.multiply(lean.setFromAxisAngle(up,
        banking * -.39 + driving * .055 * Math.sin(stride - 1.81)))
      secondaryMotion[5].bone.quaternion.multiply(lean.setFromAxisAngle(pitchAxis, sit * -.13 - .08 * low + driving * .066*Math.sin(stride - 1.06)))
      const drive = driving * (1 - compression) * (.11 + .045 * effort) * (1 + .055 * Math.sin(time * 3.17))
      const flight = air * Math.sin(Math.PI * jumpPhase)
      const reach = flight * (.24 * Math.cos(oneTurn * jumpPhase) + .06)
      for (let i = 0; i < shoulders.length; i++) {
        const { bone, axis, target, backward } = shoulders[i]
        const rear = i >= 2
        const support = rear ? .60 : .17
        const sweep = drive * Math.sin(oneTurn * (cycle - support - (i % 2) * .135))
        const offset = rear ? flight * .14 * takeoff : -reach - .07 * compression
        const arc = sweep * (rear ? .78 : 1) + offset
        bone.quaternion.premultiply(lean.setFromAxisAngle(axis, arc))
        target.position.addScaledVector(backward, arc * (rear ? .78 : .96))
      }
      secondaryMotion[5].bone.quaternion.multiply(lean.setFromAxisAngle(up, -.58 * banking))
      bandana.pose(time, stride, driving, banking)
      root.position.y = restingFloor
      root.updateMatrixWorld(true)
      if (low > .001) planting.solve(low, ground)
      else if (sit > .001) planting.solve(sit, ground)
      else if (!airborne && !resting && compression > .16) planting.solve(compression * .48, ground, true)
      const correction = planting.support(ground + (low > .001 ? .030 : .014))
      groundCorrection = Math.max(correction, groundCorrection * Math.exp(-25 * dt))
      root.position.y += groundCorrection
      for (const mesh of meshes) mesh.material.roughness = .91 - wet * .19
    },
  }
}

function createSignatureCollar(neck) {
  const collar = new T.Group()
  collar.name = 'BoydSignatureCollar'
  collar.position.set(0, .208, .003)
  collar.scale.set(.968, 1, 1.018)

  const webbing = new T.MeshStandardMaterial({ color: 0x272c29, roughness: .95 })
  const thread = new T.MeshStandardMaterial({ color: 0x9a9b88, roughness: .92 })
  const hardware = new T.MeshStandardMaterial({ color: 0x9a7950, metalness: .52, roughness: .48 })
  const band = new T.LatheGeometry([
    new T.Vector2(.369,-.033), new T.Vector2(.403,-.033), new T.Vector2(.407,-.025),
    new T.Vector2(.407,.025), new T.Vector2(.403,.033), new T.Vector2(.369,.033), new T.Vector2(.369,-.033),
  ], 48)
  collar.add(new T.Mesh(band, webbing))

  const stitches = new T.InstancedMesh(new T.BoxGeometry(.026,.005,.003), thread, 64)
  const stitch = new T.Object3D()
  for (let i = 0; i < stitches.count; i++) {
    const angle = Math.PI * (i % 32) / 16
    stitch.position.set(.407 * Math.sin(angle), i < 32 ? -.019 : .019, .407 * Math.cos(angle))
    stitch.rotation.y = angle
    stitch.updateMatrix()
    stitches.setMatrixAt(i, stitch.matrix)
  }
  collar.add(stitches)
  const clasp = collarBuckle(hardware)
  clasp.position.set(.267, -.006, .313)
  clasp.rotation.y = .70
  clasp.scale.set(.67,.53,.90)
  clasp.visible = true
  collar.add(clasp)

  const ring = new T.Mesh(new T.TorusGeometry(.045,.009,8,24), hardware)
  ring.position.set(0,-.048,.409)
  const tag = new T.Mesh(new T.CylinderGeometry(.044,.044,.012,8), hardware)
  tag.rotation.x = Math.PI / 2
  tag.position.set(0,-.114,.428)
  collar.add(ring, tag)
  neck.add(collar)
  return collar
}
