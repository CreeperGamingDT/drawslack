export type Camera = {
    x: number;
    y: number;
    r: number;
    zoom: number;
    stiffness: number; // how strong the spring is (higher = more stiff)
    damping: number; // how much the spring resists movement (higher = more resistance)
    viewAhead: number; // how far ahead of the player the camera looks
    vx: number;
    vy: number;
}
export const camera = {
    x: 1000,
    y: 500,
    r: 0,
    zoom: 1,
    stiffness: 10,
    damping: 10,
    viewAhead: 20,
    vx: 0,
    vy: 0
}

function followPlayer(player: Matter.Body, deltaTime: number) {

  const targetX = player.position.x + player.velocity.x * camera.viewAhead;
  const targetY = player.position.y + player.velocity.y * camera.viewAhead;

  // Calculate spring force (pull toward player) + damping force (resistance)
  const forceX = (targetX - camera.x) * camera.stiffness - camera.vx * camera.damping;
  const forceY = (targetY - camera.y) * camera.stiffness - camera.vy * camera.damping;

  // Apply acceleration to velocity
  camera.vx += forceX * deltaTime;
  camera.vy += forceY * deltaTime;

  // Apply velocity to position
  camera.x += camera.vx * deltaTime;
  camera.y += camera.vy * deltaTime;
}


export function updateCamera(player: Matter.Body, deltaTime: number) {
    followPlayer(player, deltaTime);
}