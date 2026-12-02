import * as THREE from 'three';
import {basisFor} from './frames.js';

const finiteVector = value => value?.isVector3 && value.toArray().every(Number.isFinite);

// The preview and the stored sketch use the same rigid motion, T(delta) T(pivot) R T(-pivot).
export function sketchPlaneTransform(delta, pivot, normal, degrees = 0) {
  if (!finiteVector(delta) || delta.length() > 20000) throw Error('移動距離を確認してください');
  if (!Number.isFinite(degrees) || Math.abs(degrees) > 360) throw Error('回転角度は−360〜360°で入力してください');
  const angle = degrees % 360;
  const matrix = new THREE.Matrix4();
  let axis = null;
  if (angle) {
    if (!finiteVector(pivot) || !finiteVector(normal) || normal.lengthSq() < 1e-12) throw Error('回転の基準点と作図面を確認してください');
    axis = normal.clone().normalize();
    matrix.makeRotationAxis(axis, THREE.MathUtils.degToRad(angle));
    matrix.setPosition(pivot.clone().sub(pivot.clone().applyMatrix4(matrix)).add(delta));
  } else {
    matrix.setPosition(delta);
  }
  return {matrix, axis, angle, delta};
}

export function transformSketchFeature(feature, transform) {
  const {matrix, axis, angle, delta} = transform;
  const basis = basisFor(feature);
  if (Math.abs(delta.dot(basis.n)) > 1e-6) throw Error('スケッチの面内で移動してください');
  const sign = axis ? basis.n.dot(axis) : 1;
  if (Math.abs(sign) < 1 - 1e-8) throw Error('同じ作図平面のスケッチを選択してください');
  const localAngle = sign < 0 ? -angle : angle;
  const radians = THREE.MathUtils.degToRad(localAngle);
  const c = Math.cos(radians), s = Math.sin(radians);
  const offset = new THREE.Vector3().setFromMatrixPosition(matrix);
  const du = offset.dot(basis.u), dv = offset.dot(basis.v);
  const transformUV = ([u, v]) => [c*u - s*v + du, s*u + c*v + dv];

  const next = structuredClone(feature);
  const center = new THREE.Vector3(feature.x, feature.y, feature.z).applyMatrix4(matrix);
  Object.assign(next, {x:center.x, y:center.y, z:center.z});
  if (angle) next.angle = ((feature.angle || 0) + localAngle) % 360;
  if (next.points) next.points = feature.points.map(transformUV);
  if (angle && next.tangents) {
    for (const [end, tangent] of Object.entries(next.tangents)) {
      if (tangent != null) next.tangents[end] = ((tangent + localAngle) % 360 + 540) % 360 - 180;
    }
  }
  if (angle && next.arc?.endTangent) {
    const [u, v] = next.arc.endTangent;
    next.arc.endTangent = [c*u - s*v, s*u + c*v];
  }
  if (next.textOutline) {
    const text = next.textOutline;
    if (Number.isFinite(text.u) && Number.isFinite(text.v)) [text.u, text.v] = transformUV([text.u, text.v]);
    if (angle) text.angle = ((text.angle || 0) + localAngle) % 360;
  }
  return next;
}
