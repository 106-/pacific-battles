/* 形の組み立て器。単位はメートルで、+x=艦首（機首）、+y=上、+z=右舷（右翼） */

/** 面の種類。マテリアル（world/materials.js）が木目や外板の模様を描き分ける */
export const PLAIN = 0;
export const WOOD = 1;
export const HULL_PLATE = 2;

/** 座標の並び。1行に収めて書くための関数で、受け取った配列をそのまま返す */
export const points = (...list) => list;

const parsedColors = {};
const parseColor = (color) => (parsedColors[color] ??= new THREE.Color(color));

const subtract = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const normalize = (v) => {
  const length = Math.hypot(...v) || 1;
  return v.map((value) => value / length);
};
const float32 = (values, size) => new THREE.Float32BufferAttribute(values, size);

export class ModelBuilder {
  positions = [];
  normals = [];
  colors = [];
  surfaces = [];
  linePositions = [];
  lineColors = [];

  #vertex(position, normal, color, surface) {
    this.positions.push(...position);
    this.normals.push(...normal);
    this.colors.push(color.r, color.g, color.b);
    this.surfaces.push(surface);
  }

  /** 三角形。頂点は表から見て反時計回り。normals を渡すとなめらかな面になる */
  tri(a, b, c, color, surface = PLAIN, normalA, normalB, normalC) {
    const parsed = parseColor(color);
    if (!normalA) normalA = normalB = normalC = normalize(cross(subtract(b, a), subtract(c, a)));
    this.#vertex(a, normalA, parsed, surface);
    this.#vertex(b, normalB, parsed, surface);
    this.#vertex(c, normalC, parsed, surface);
  }

  quad(a, b, c, d, color, surface = PLAIN) {
    this.tri(a, b, c, color, surface);
    this.tri(a, c, d, color, surface);
  }

  /**
   * 箱。x, z は中心、y は底面。length=x方向, width=z方向
   * options: taper, taperWidth（上面の縮小率）, lean（上面の前後のずれ）, rotation（y軸まわり）,
   *   topColor, surface（上面の種類）, hasBottom（底面も作る）
   */
  box(x, y, z, length, height, width, color, options = {}) {
    const { taper = 1, taperWidth = taper, lean = 0, rotation = 0, topColor = color, surface, hasBottom } = options;
    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);
    const at = (forward, up, right) => [x + forward * cos + right * sin, y + up, z - forward * sin + right * cos];
    const l = length / 2;
    const w = width / 2;
    const bottom = [at(-l, 0, -w), at(l, 0, -w), at(l, 0, w), at(-l, 0, w)];
    const top = [
      at(-l * taper + lean, height, -w * taperWidth),
      at(l * taper + lean, height, -w * taperWidth),
      at(l * taper + lean, height, w * taperWidth),
      at(-l * taper + lean, height, w * taperWidth),
    ];
    this.quad(top[0], top[3], top[2], top[1], topColor, surface);
    if (hasBottom) this.quad(...bottom, color);
    for (let i = 0; i < 4; i++) {
      const next = (i + 1) % 4;
      this.quad(bottom[i], top[i], top[next], bottom[next], color);
    }
  }

  /** 縦の円柱。options: sides, topRadius, stretch（前後に伸ばす倍率）, lean（上面の前後のずれ）, topColor */
  cylinder(x, y, z, radius, height, color, options = {}) {
    const { sides = 14, topRadius = radius, stretch = 1, lean = 0, topColor = color } = options;
    const bottom = [];
    const top = [];
    for (let i = 0; i <= sides; i++) {
      const angle = (i / sides) * Math.PI * 2;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      bottom.push([x + cos * radius * stretch, y, z + sin * radius]);
      top.push([x + lean + cos * topRadius * stretch, y + height, z + sin * topRadius]);
    }
    const normalAt = (i) => {
      const angle = (i / sides) * 6.2832;
      return [Math.cos(angle), 0, Math.sin(angle)];
    };
    for (let i = 0; i < sides; i++) {
      const normal = normalAt(i);
      const nextNormal = normalAt(i + 1);
      this.tri(bottom[i], top[i], top[i + 1], color, PLAIN, normal, normal, nextNormal);
      this.tri(bottom[i], top[i + 1], bottom[i + 1], color, PLAIN, normal, nextNormal, nextNormal);
      this.tri([x + lean, y + height, z], top[i + 1], top[i], topColor);
    }
  }

  /** 2点を結ぶ管。先端の半径を変えれば円錐になる */
  tube(from, to, radius, color, sides = 4, endRadius = radius) {
    const axis = normalize(subtract(to, from));
    const helper = Math.abs(axis[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
    const u = normalize(cross(axis, helper));
    const w = cross(axis, u);
    const directionAt = (i) => {
      const angle = (i / sides) * 6.28318;
      return [0, 1, 2].map((k) => u[k] * Math.cos(angle) + w[k] * Math.sin(angle));
    };
    const offset = (origin, direction, distance) => origin.map((value, k) => value + direction[k] * distance);
    for (let i = 0; i < sides; i++) {
      const direction = directionAt(i);
      const nextDirection = directionAt(i + 1);
      const start = offset(from, direction, radius);
      const nextStart = offset(from, nextDirection, radius);
      const end = offset(to, direction, endRadius);
      const nextEnd = offset(to, nextDirection, endRadius);
      this.tri(start, nextEnd, end, color, PLAIN, direction, nextDirection, direction);
      this.tri(start, nextStart, nextEnd, color, PLAIN, direction, nextDirection, nextDirection);
      if (sides > 4) this.tri(to, end, nextEnd, color);
    }
  }

  /**
   * [x, z] の並びで描いた輪郭を bottomY から topY まで押し出す
   * options: taper（上面の縮小率）, topColor, bottomColor（指定すると底面も作る）, surface（上面の種類）
   */
  extrude(outline, bottomY, topY, color, options = {}) {
    const { taper = 1, topColor = color, bottomColor, surface = PLAIN } = options;
    const count = outline.length;
    let centerX = 0;
    let centerZ = 0;
    for (const [x, z] of outline) {
      centerX += x / count;
      centerZ += z / count;
    }
    const top = outline.map(([x, z]) => [centerX + (x - centerX) * taper, topY, centerZ + (z - centerZ) * taper]);
    const topCenter = [centerX, topY, centerZ];
    const bottomCenter = [centerX, bottomY, centerZ];
    let area = 0; // 符号で輪郭の回りかたを見分ける
    outline.forEach(([x, z], i) => {
      const [nextX, nextZ] = outline[(i + 1) % count];
      area += x * nextZ - nextX * z;
    });
    for (let i = 0; i < count; i++) {
      const next = (i + 1) % count;
      const a = [outline[i][0], bottomY, outline[i][1]];
      const b = [outline[next][0], bottomY, outline[next][1]];
      if (area > 0) {
        this.quad(a, top[i], top[next], b, color);
        this.tri(topCenter, top[next], top[i], topColor, surface);
        if (bottomColor) this.tri(bottomCenter, a, b, bottomColor);
      } else {
        this.quad(b, top[next], top[i], a, color);
        this.tri(topCenter, top[i], top[next], topColor, surface);
        if (bottomColor) this.tri(bottomCenter, b, a, bottomColor);
      }
    }
  }

  /** 索具や手すりなどの細い線 */
  line(from, to, color = '#c9d2d4') {
    const { r, g, b } = parseColor(color);
    this.linePositions.push(...from, ...to);
    this.lineColors.push(r, g, b, r, g, b);
  }

  /** 右舷（1）と左舷（-1）に同じものを作る */
  mirror(build) {
    build(1);
    build(-1);
  }

  /** {solid: 面, lines: 線（なければ null）} */
  build() {
    const solid = new THREE.BufferGeometry();
    solid.setAttribute('position', float32(this.positions, 3));
    solid.setAttribute('normal', float32(this.normals, 3));
    solid.setAttribute('color', float32(this.colors, 3));
    solid.setAttribute('aK', float32(this.surfaces, 1));
    solid.computeBoundingSphere();
    if (!this.linePositions.length) return { solid, lines: null };
    const lines = new THREE.BufferGeometry();
    lines.setAttribute('position', float32(this.linePositions, 3));
    lines.setAttribute('color', float32(this.lineColors, 3));
    return { solid, lines };
  }
}

/** addParts(組み立て器) で作った形を、回転して (x, y, z) に取りつける。線は写さない */
export function attachRotated(target, addParts, x, y, z, angle, scale = 1) {
  const part = new ModelBuilder();
  addParts(part);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  for (let i = 0; i < part.positions.length; i += 3) {
    const px = part.positions[i] * scale;
    const pz = part.positions[i + 2] * scale;
    const nx = part.normals[i];
    const nz = part.normals[i + 2];
    target.positions.push(x + px * cos - pz * sin, y + part.positions[i + 1] * scale, z + px * sin + pz * cos);
    target.normals.push(nx * cos - nz * sin, part.normals[i + 1], nx * sin + nz * cos);
  }
  target.colors.push(...part.colors);
  target.surfaces.push(...part.surfaces);
}
