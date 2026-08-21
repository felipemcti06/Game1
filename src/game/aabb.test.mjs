import { aabb, clamp, playerBox } from './constants.js';

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

assert(aabb({ x: 0, y: 0, width: 10, height: 10 }, { x: 9, y: 9, width: 5, height: 5 }), 'overlapping boxes must collide');
assert(!aabb({ x: 0, y: 0, width: 10, height: 10 }, { x: 11, y: 0, width: 5, height: 5 }), 'separated boxes must not collide');
assert(clamp(15, 0, 10) === 10, 'clamp should cap to max');
assert(clamp(-4, 0, 10) === 0, 'clamp should cap to min');

const player = { x: 100, y: 200, width: 80, height: 80 };
const box = playerBox(player);
assert(box.width < player.width && box.height < player.height, 'player hitbox should be inset');

console.log('AABB checks ok');
