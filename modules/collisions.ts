import { aabb } from "./aabb";
import { Box, Circle, GameObject, Point } from "./types";

function getCenter(object1: GameObject) {
  if (object1.type === "box") {
    return { x: object1.x + object1.w / 2, y: object1.y + object1.h / 2 };
  } else if (object1.type === "circle") {
    return { x: object1.x, y: object1.y };
  }
  return { x: 0, y: 0 }; // keep TS happy
}
const ALMOST_ZERO = 1e-8; // small value to avoid floating point errors

export type CollisionFail = {
  isColliding: false;
  normal: null;
  contact: null;
  depth: null;
};
export type CollisionSuccess = {
  isColliding: true;
  normal: Point;
  contact: Point; // only one for simplicity (less accurate)
  depth: number;
};
export function interpolate(p1: Point, p2: Point, t: number): Point {
  return {
    x: p1.x + (p2.x - p1.x) * t,
    y: p1.y + (p2.y - p1.y) * t,
  };
}

export function boxToPoints(box: Box) {
  // get half size
  const hw = box.w / 2;
  const hh = box.h / 2;

  // get center
  const cx = box.x + hw;
  const cy = box.y + hh;

  // Precompute optimization
  const cos = Math.cos(box.r);
  const sin = Math.sin(box.r);
  const hwCos = hw * cos;
  const hwSin = hw * sin;
  const hhCos = hh * cos;
  const hhSin = hh * sin;

  return [
    { x: cx + (-hwCos + hhSin), y: cy + (-hwSin - hhCos) }, // Top-left
    { x: cx + (hwCos + hhSin), y: cy + (hwSin - hhCos) }, // Top-right
    { x: cx + (hwCos - hhSin), y: cy + (hwSin + hhCos) }, // Bottom-right
    { x: cx + (-hwCos - hhSin), y: cy + (-hwSin + hhCos) }, // Bottom-left
  ];
}

export function getSlope(p1: Point, p2: Point) {
  const dx = p2.x - p1.x; // get diff x
  const dy = p2.y - p1.y; // get diff y

  // handle vertical line to avoid division by zero
  if (dx === 0 && dy !== 0) {
    return { x: 0, y: dy > 0 ? 1 : -1, length: Math.abs(dy), slope: Infinity }; // vertical line
  }

  // precompute horizontal line
  if (dx !== 0 && dy === 0) {
    return { x: dx > 0 ? 1 : -1, y: 0, length: Math.abs(dx), slope: 0 }; // horizontal line
  }

  const length = Math.sqrt(dx * dx + dy * dy); // get length to normalize
  return { x: dx / length, y: dy / length, length, slope: dy / dx }; // return normalized slope and length
}

// clip a line segment against a scalar range
function clipSegment(p1: Point, p2: Point, min: number, max: number, axis: Point): Point[] {

    // get dot product
    const s1 = p1.x * axis.x + p1.y * axis.y;
    const s2 = p2.x * axis.x + p2.y * axis.y;

    // get diff in x axis (of var axis)
    const delta = s2 - s1;

    // segment is parallel to clipping boundaries
    if (Math.abs(delta) < ALMOST_ZERO) {
        return s1 >= min && s1 <= max ? [p1, p2] : [];
    }

    // get t values (percentage along the segment)
    const t1 = (min - s1) / delta;
    const t2 = (max - s1) / delta;

    // clamp t values to 0-1
    const tMin = Math.max(0, Math.min(t1, t2));
    const tMax = Math.min(1, Math.max(t1, t2));

    // min should not be greater than max
    if (tMin > tMax) return [];

    // if the range is ~0 return 1 point
    if (Math.abs(tMin - tMax) < ALMOST_ZERO) {
        return [interpolate(p1, p2, tMin)];
    }

    // clip the segment normally
    return [interpolate(p1, p2, tMin), interpolate(p1, p2, tMax)];
}

export function getInvInertia(object: GameObject): number {
    if (object.invMass === 0) return 0; // immovable object, no rotation

    const mass = 1 / object.invMass;

    if (object.type === "box") return 1 / (mass * (object.w ** 2 + object.h ** 2) / 12);

    if (object.type === "circle") return 1 / (mass * object.radius ** 2 / 2);

    return 0; // keep TS happy
}

export function resolveCollision(
    object1: GameObject,
    object2: GameObject,
    collisionResult: CollisionSuccess
) {
    let doLinearImpulse = true;
    let doRotationalImpulse = true;
    const { normal, depth, contact } = collisionResult;  

    const totalInvMass = object1.invMass + object2.invMass;
    if (totalInvMass === 0) return; // both objects are immovable



    // --- Velocity resolution ---
    const relativeVelocity = {
        x: object2.vx - object1.vx,
        y: object2.vy - object1.vy,
    };

    // calculate force needed (impulse) for both objects
    const velocityOnNormal = relativeVelocity.x * normal.x + relativeVelocity.y * normal.y;
    if (velocityOnNormal > 0) doLinearImpulse = false; // objects are moving apart, do not resolve

    const restitution = Math.min(object1.elasticity, object2.elasticity); // combined elasticity

    const impulseMagnitude = (-(1 + restitution) * velocityOnNormal) / totalInvMass;

    // apply impulse to linear velocity later


    // --- Rotational resolution ---
    
    // get relative contact points
    const center1 = getCenter(object1);
    const center2 = getCenter(object2);
    // assuming center of mass is center of object)
    const rcontact1 = {
        x: contact.x - center1.x,
        y: contact.y - center1.y,
    };
    const rcontact2 = {
        x: contact.x - center2.x,
        y: contact.y - center2.y,
    };

    // get velocity at contact points
    const vcontact1 = {
        x: object1.vx - object1.vr * rcontact1.y,
        y: object1.vy + object1.vr * rcontact1.x,
    };
    const vcontact2 = {
        x: object2.vx - object2.vr * rcontact2.y,
        y: object2.vy + object2.vr * rcontact2.x,
    };

    // get relative velocity at contact points
    const rcontactVelocity = {
        x: vcontact2.x - vcontact1.x,
        y: vcontact2.y - vcontact1.y,
    };

    // Optimization: precompute cross products
    const r1CrossN = rcontact1.x * normal.y - rcontact1.y * normal.x;
    const r2CrossN = rcontact2.x * normal.y - rcontact2.y * normal.x;
    
    // project onto normal
    const rcontactVelocityOnNormal = rcontactVelocity.x * normal.x + rcontactVelocity.y * normal.y;

    if (rcontactVelocityOnNormal >= 0) doRotationalImpulse = false; // objects are moving apart, do not resolve
    
    // calculate rotational impulse
    const denominator = object1.invMass + object2.invMass + (r1CrossN) ** 2 * object1.invInertia + (r2CrossN) ** 2 * object2.invInertia;
    if (denominator <= ALMOST_ZERO) doRotationalImpulse = false; // both objects are immovable, do not resolve
    const rotationalImpulseMagnitude = (-(1 + restitution) * rcontactVelocityOnNormal) / denominator;

    console.log("b",object1)


    // apply linear impulse
    if (doLinearImpulse) {
        object1.vx -= (impulseMagnitude * normal.x) * object1.invMass;
        object1.vy -= (impulseMagnitude * normal.y) * object1.invMass;

        object2.vx += (impulseMagnitude * normal.x) * object2.invMass;
        object2.vy += (impulseMagnitude * normal.y) * object2.invMass;
    }

    // apply rotational impulse
    if (doRotationalImpulse) {
      object1.vr -= (rotationalImpulseMagnitude * r1CrossN) * object1.invInertia;
      object2.vr += (rotationalImpulseMagnitude * r2CrossN) * object2.invInertia;
    }

    // --- Minimum Translation Vector (MTV) resolution ---
    
    // move objects away based on normal and mass (more mass moves less)
    const correction = depth / totalInvMass;

    object1.x -= normal.x * correction * object1.invMass;
    object1.y -= normal.y * correction * object1.invMass;

    object2.x += normal.x * correction * object2.invMass;
    object2.y += normal.y * correction * object2.invMass;
    console.log("a",object1)

    
}

export function SATCollision(object1: GameObject, object2: GameObject): CollisionSuccess | CollisionFail {
  if (object1.type === "box" && object2.type === "box") {
    return boxSatCollision(object1, object2);
  } else if (object1.type === "circle" && object2.type === "box") {
    const c = boxCircleSatCollision(object2, object1);
    if (!c.isColliding) return c;
    c.normal.x *= -1;
    c.normal.y *= -1;
    return c;
  } else if (object1.type === "box" && object2.type === "circle") {
    return boxCircleSatCollision(object1, object2);
  } 
  else if (object1.type === "circle" && object2.type === "circle") {
    //TODO: add circle-circle collision
  }
  return { isColliding: false, normal: null, depth: null, contact: null }; // keep TS happy
}

export function boxCircleSatCollision(box: Box, circle: Circle): CollisionSuccess | CollisionFail {
  // Optimization: Precompute
  const cosNeg = Math.cos(-box.r);
  const sinNeg = Math.sin(-box.r); 
  const cos = Math.cos(box.r);
  const sin = Math.sin(box.r);

  // Translate circle relative to box center
  const center = getCenter(box);
  const translatedCircle = {
    x: circle.x - center.x,
    y: circle.y - center.y,
  };

  // Rotate circle coords into box space (so box is axis-aligned)
  const rotatedCircle = {
    x: translatedCircle.x * cosNeg - translatedCircle.y * sinNeg,
    y: translatedCircle.x * sinNeg + translatedCircle.y * cosNeg,
  };

  // Get closest points on box edge to circle center
  const closestX = Math.max(-box.w / 2, Math.min(rotatedCircle.x, box.w / 2));
  const closestY = Math.max(-box.h / 2, Math.min(rotatedCircle.y, box.h / 2));

  // get distance to that point
  const dx = rotatedCircle.x - closestX;
  const dy = rotatedCircle.y - closestY;
  const distanceSquared = dx * dx + dy * dy;
  const distance = Math.sqrt(distanceSquared);
  const contact = { x: closestX, y: closestY };

  if (distance > circle.radius) {
    return { isColliding: false, normal: null, depth: null, contact: null }; // circle is outside the box
  }
  // else touching or inside the box

  let normal: Point;
  let depth: number;
  // if inside box
  if (Math.abs(rotatedCircle.x) <= box.w / 2 && Math.abs(rotatedCircle.y) <= box.h / 2) {
    // circle is inside the box, so we need to find the closest edge to push it out
    const faceX = box.w / 2 - Math.abs(rotatedCircle.x);
    const faceY = box.h / 2 - Math.abs(rotatedCircle.y);

    if (faceX < faceY) {
      normal = { x: Math.sign(rotatedCircle.x), y: 0 };
      depth = circle.radius + faceX; // penetration depth
    } else {
      normal = { x: 0, y: Math.sign(rotatedCircle.y) };
      depth = circle.radius + faceY; // penetration depth
    }

  } else {
    // Calculate the collision normal normally
    normal = {
      x: dx / distance,
      y: dy / distance,
    };

    depth = circle.radius - distance; // penetration depth
  }


  // Transform normal back into world space
  const worldNormal = {
      x: normal.x * cos - normal.y * sin,
      y: normal.x * sin + normal.y * cos,
  };
  const worldContact = {
      x: contact.x * cos - contact.y * sin + center.x,
      y: contact.x * sin + contact.y * cos + center.y,
  };

  /*if (!(Math.abs(rotatedCircle.x) <= box.w / 2 && Math.abs(rotatedCircle.y) <= box.h / 2)) {
    console.log('outside')
    worldNormal.y *= -1;
  } else {
    //worldNormal.x *= -1;
    worldNormal.y *= -1;
  }*/
  return { isColliding: true, normal: worldNormal, depth, contact: worldContact };
}

//!TEMP

export function boxSatCollision(box1: Box, box2: Box): CollisionSuccess | CollisionFail {
  // Optimization: Precompute cos and sin for box1 and box2
  const cos1 = Math.cos(box1.r);
  const sin1 = Math.sin(box1.r);
  const cos2 = Math.cos(box2.r);
  const sin2 = Math.sin(box2.r);

  // --- Optimization: Initially do an AABB collision to check if its even close ---

  // get half axis-aligned w and h inside the box 
  const hw1 = (box1.w * Math.abs(cos1) + box1.h * Math.abs(sin1)) / 2;
  const hh1 = (box1.w * Math.abs(sin1) + box1.h * Math.abs(cos1)) / 2;
  const hw2 = (box2.w * Math.abs(cos2) + box2.h * Math.abs(sin2)) / 2;
  const hh2 = (box2.w * Math.abs(sin2) + box2.h * Math.abs(cos2)) / 2;
  // getting abs of cos and sin to prevent negative values in certain rotations

  // get aabb (could omit and directly check aabb for better memory efficiency)
  const center1 = getCenter(box1);
  const center2 = getCenter(box2);
  const box1AABB = {
    x: center1.x - hw1,
    y: center1.y - hh1,
    w: hw1 * 2,
    h: hh1 * 2,
  };
  const box2AABB = {
    x: center2.x - hw2,
    y: center2.y - hh2,
    w: hw2 * 2,
    h: hh2 * 2,
  };
  //check aabb
  if (!aabb(box1AABB, box2AABB)) return { isColliding: false, normal: null, depth: null, contact: null }; // No collision if AABBs dont even overlap

  // Get points of box1
  const box1Points = boxToPoints(box1);

  // Get points of box2
  const box2Points = boxToPoints(box2);

  // Get axes to test (normals of box edges)
  const axes = [
    {axis: { x: cos1, y: sin1 }, owner: box1},
    {axis: { x: -sin1, y: cos1 }, owner: box1},
    {axis: { x: cos2, y: sin2 }, owner: box2},
    {axis: { x: -sin2, y: cos2 }, owner: box2},
  ]; // Optimzations: Compute axes from box rotation rather than points and only use 2 axes per box since the other 2 are parallel

  // Check for overlap on each axis
  let minOverlap = Infinity;
  let normalOverlap: Point | null = null;
  let referenceBox: Box | null = null;
  for (const {axis, owner} of axes) {
    // Project box1 onto axis
    let min1 = Infinity;
    let max1 = -Infinity;
    for (const point of box1Points) {
      const projection = point.x * axis.x + point.y * axis.y; // dot product to project point onto axis (basically rotates the x,y coordinates where 0 in x is the axis and 0 in y is perpendicular to the axis)
      min1 = Math.min(min1, projection);
      max1 = Math.max(max1, projection);
    }
    // Project box2 onto axis
    let min2 = Infinity;
    let max2 = -Infinity;
    for (const point of box2Points) {
      const projection = point.x * axis.x + point.y * axis.y; // dot product to project point onto axis (basically rotates the x,y coordinates where 0 in x is the axis and 0 in y is perpendicular to the axis)
      min2 = Math.min(min2, projection);
      max2 = Math.max(max2, projection);
    }
    // Check if any of the projections overlap
    if (max1 < min2 || max2 < min1) return { isColliding: false, normal: null, depth: null, contact: null }; // No overlap, so no collision

    // calculate overlap
    const overlap = Math.min(max1, max2) - Math.max(min1, min2);

    // normal is axis with least overlap
    if (overlap < minOverlap) {
      minOverlap = overlap;
      normalOverlap = axis;
      referenceBox = owner;
    }
  }
  if (!normalOverlap) return { isColliding: false, normal: null, depth: null, contact: null }; // never happens, but keeps TS happy
  if (!referenceBox) return { isColliding: false, normal: null, depth: null, contact: null }; // never happens, but keeps TS happy

  // orient normal to be box1 -> box2 (so that resolution moves box1 away from box2)
  const dx = center2.x - center1.x;
  const dy = center2.y - center1.y;

  if (dx * normalOverlap.x + dy * normalOverlap.y < 0) {
    normalOverlap.x *= -1;
    normalOverlap.y *= -1;
  }

  // --- Contact Point ---
  const incidentBox = referenceBox === box1 ? box2 : box1;
  
  const referenceBoxPoints = referenceBox === box1 ? box1Points : box2Points;
  const incidentBoxPoints = referenceBox === box1 ? box2Points : box1Points;
  
  // reference box -> incident box
  const referenceNormal = referenceBox === box1 ? normalOverlap : { x: -normalOverlap.x, y: -normalOverlap.y };

  const referenceCenter = getCenter(referenceBox);
  const incidentCenter = getCenter(incidentBox);

  // start min-maxing

  // find reference face with outward direction closest to reference normal
  let referenceFace = 0;
  let maxDot = -Infinity;

  for (let i = 0; i < 4; i++) {
      // get edge normal
      const next = (i + 1) % 4;

      const midpoint = {
          x: (referenceBoxPoints[i].x + referenceBoxPoints[next].x) / 2,
          y: (referenceBoxPoints[i].y + referenceBoxPoints[next].y) / 2,
      };

      const outward = {
          x: midpoint.x - referenceCenter.x,
          y: midpoint.y - referenceCenter.y,
      };

      const length = Math.hypot(outward.x, outward.y);
      outward.x /= length;
      outward.y /= length;
      // end get edge normal

      // compare how aligned it is (best = 1, worst = -1)
      const d = outward.x * referenceNormal.x + outward.y * referenceNormal.y;

      // if more aligned, set it
      if (d > maxDot) {
          maxDot = d;
          referenceFace = i;
      }
  }
  // get vertices (points) of reference face
  const referenceV1 = referenceBoxPoints[referenceFace];
  const referenceV2 = referenceBoxPoints[(referenceFace + 1) % 4];

  // find incident face with outward direction farthest from reference normal
  let incidentFace = 0;
  let minDot = Infinity;
  for (let i = 0; i < 4; i++) {
      // get edge normal
      const next = (i + 1) % 4;

      const midpoint = {
          x: (incidentBoxPoints[i].x + incidentBoxPoints[next].x) / 2,
          y: (incidentBoxPoints[i].y + incidentBoxPoints[next].y) / 2,
      };

      const outward = {
          x: midpoint.x - incidentCenter.x,
          y: midpoint.y - incidentCenter.y,
      };

      const length = Math.hypot(outward.x, outward.y);
      outward.x /= length;
      outward.y /= length;
      // end get edge normal

      // compare how aligned it is (best = 1, worst = -1)
      const d = outward.x * referenceNormal.x + outward.y * referenceNormal.y;

      // if less aligned, set it
      if (d < minDot) {
          minDot = d;
          incidentFace = i;
      }
  }
  // get vertices (points) of incident face
  const incidentV1 = incidentBoxPoints[incidentFace];
  const incidentV2 = incidentBoxPoints[(incidentFace + 1) % 4];

  // calculate reference face tangent (perpendicular to normal)
  const referenceTangent = {
      x: referenceV2.x - referenceV1.x,
      y: referenceV2.y - referenceV1.y,
  };
  const length = Math.hypot(referenceTangent.x, referenceTangent.y);
  referenceTangent.x /= length;
  referenceTangent.y /= length;

  // get the tangent projection range (min and max) of the reference face
  const projectionV1 = referenceV1.x * referenceTangent.x + referenceV1.y * referenceTangent.y;
  const projectionV2 = referenceV2.x * referenceTangent.x + referenceV2.y * referenceTangent.y;
  const minProjection = Math.min(projectionV1, projectionV2);
  const maxProjection = Math.max(projectionV1, projectionV2);

  // clip incident face to reference face
  const clippedPoints = clipSegment(incidentV1, incidentV2, minProjection, maxProjection, referenceTangent);

  // keep points behind the reference face (on the side of the normal)
  const contacts = clippedPoints.filter(p => {
      const relative = {
          x: p.x - referenceV1.x,
          y: p.y - referenceV1.y,
      }
      const projection = relative.x * referenceNormal.x + relative.y * referenceNormal.y;
      return projection <= ALMOST_ZERO; // allow floating point error
  })
  if (contacts.length === 0) return { isColliding: false, normal: null, depth: null, contact: null }; // no contact points means no collision

  // get contact point (average of contacts)
  let worldContact: Point | null = { x: 0, y: 0 };

  for (const point of contacts) {
    const relative = {
        x: point.x - referenceV1.x,
        y: point.y - referenceV1.y,
    };
    
      // get how far the point is along the reference normal
      const separation = relative.x * referenceNormal.x + relative.y * referenceNormal.y;

      worldContact.x += point.x - referenceNormal.x * separation / 2;
      worldContact.y += point.y - referenceNormal.y * separation / 2;
  }

  // average it out
  worldContact.x /= contacts.length;
  worldContact.y /= contacts.length;

  return { isColliding: true, normal: normalOverlap, depth: minOverlap, contact: worldContact }; // All axes overlap, so there is a collision
}
