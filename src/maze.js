// Maze generation and rendering
const CELL = 24;
// Wall types: 1=wall, 0=dot, 2=empty, 3=power pellet, 4=ghost house
const RAW_MAP = [
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
  [1,3,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,3,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,0,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,0,1],
  [1,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,1],
  [1,1,1,1,0,1,1,1,2,1,2,1,1,1,0,1,1,1,1],
  [2,2,2,1,0,1,2,2,2,2,2,2,2,1,0,1,2,2,2],
  [1,1,1,1,0,1,2,1,1,4,1,1,2,1,0,1,1,1,1],
  [2,2,2,2,0,2,2,1,4,4,4,1,2,2,0,2,2,2,2],
  [1,1,1,1,0,1,2,1,1,1,1,1,2,1,0,1,1,1,1],
  [2,2,2,1,0,1,2,2,2,2,2,2,2,1,0,1,2,2,2],
  [1,1,1,1,0,1,0,1,1,1,1,1,0,1,0,1,1,1,1],
  [1,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1],
  [1,0,1,1,0,1,1,1,0,1,0,1,1,1,0,1,1,0,1],
  [1,3,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,3,1],
  [1,1,0,1,0,1,0,1,1,1,1,1,0,1,0,1,0,1,1],
  [1,0,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,0,1],
  [1,0,1,1,1,1,1,1,0,1,0,1,1,1,1,1,1,0,1],
  [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];
const MAZE_H = RAW_MAP.length;
const MAZE_W = RAW_MAP[0].length;

class Maze {
  constructor() {
    this.map = RAW_MAP.map(r => [...r]);
    this.totalDots = 0;
    this.eaten = 0;
    for (let y = 0; y < MAZE_H; y++)
      for (let x = 0; x < MAZE_W; x++)
        if (this.map[y][x] === 0 || this.map[y][x] === 3) this.totalDots++;
  }
  reset() {
    this.map = RAW_MAP.map(r => [...r]);
    this.eaten = 0;
    for (let y = 0; y < MAZE_H; y++)
      for (let x = 0; x < MAZE_W; x++)
        if (this.map[y][x] === 0 || this.map[y][x] === 3) this.totalDots++;
  }
  isWall(x, y) {
    if (x < 0 || x >= MAZE_W || y < 0 || y >= MAZE_H) return false; // tunnel
    return this.map[y][x] === 1;
  }
  canMove(x, y) {
    if (y < 0 || y >= MAZE_H) return false;
    if (x < -1 || x >= MAZE_W + 1) return false;
    const wx = Math.floor(x);
    const wy = Math.floor(y);
    if (wy < 0 || wy >= MAZE_H) return true; // above/below maze
    if (wx < 0 || wx >= MAZE_W) {
      // Tunnel - check if we're in tunnel row
      if (wy === 9) return true;
      return false;
    }
    return this.map[wy][wx] !== 1 && this.map[wy][wx] !== 4;
  }
  hasDot(x, y) {
    const cx = Math.round(x);\n    const cy = Math.round(y);
    if (cx < 0 || cx >= MAZE_W || cy < 0 || cy >= MAZE_H) return false;
    return this.map[cy][cx] === 0;
  }
  hasPower(x, y) {
    const cx = Math.round(x);
    const cy = Math.round(y);
    if (cx < 0 || cx >= MAZE_W || cy < 0 || cy >= MAZE_H) return false;
    return this.map[cy][cx] === 3;
  }
  eatDot(x, y) {
    const cx = Math.round(x);
    const cy = Math.round(y);
    if (cx < 0 || cx >= MAZE_W || cy < 0 || cy >= MAZE_H) return 0;
    if (this.map[cy][cx] === 0) {
      this.map[cy][cx] = 2;
      this.eaten++;
      return 10;
    }
    return 0;
  }
  eatPower(x, y) {
    const cx = Math.round(x);
    const cy = Math.round(y);
    if (cx < 0 || cx >= MAZE_W || cy < 0 || cy >= MAZE_H) return 0;
    if (this.map[cy][cx] === 3) {
      this.map[cy][cx] = 2;
      this.eaten++;
      return 50;
    }
    return 0;
  }
  isCleared() {
    return this.eaten >= this.totalDots;
  }
  draw(ctx, scrollX, scrollY) {
    for (let y = 0; y < MAZE_H; y++) {
      for (let x = 0; x < MAZE_W; x++) {
        const v = this.map[y][x];
        const sx = x * CELL - scrollX;
        const sy = y * CELL - scrollY;
        if (v === 1) {
          ctx.fillStyle = '#1a1aff';
          ctx.fillRect(sx, sy, CELL, CELL);
          ctx.strokeStyle = '#3333ff';
          ctx.lineWidth = 2;
          // Draw inner hollow for wall effect
          ctx.strokeRect(sx + 3, sy + 3, CELL - 6, CELL - 6);
        } else if (v === 0) {
          ctx.fillStyle = '#ffb897';
          ctx.beginPath();
          ctx.arc(sx + CELL/2, sy + CELL/2, 3, 0, Math.PI * 2);
          ctx.fill();
        } else if (v === 3) {
          ctx.fillStyle = '#ffb897';
          const pulse = 4 + Math.sin(Date.now() / 200) * 2;
          ctx.beginPath();
          ctx.arc(sx + CELL/2, sy + CELL/2, pulse, 0, Math.PI * 2);
          ctx.fill();
        } else if (v === 4) {
          ctx.fillStyle = '#331133';
          ctx.fillRect(sx, sy, CELL, CELL);
        }
      }
    }
  }
}
