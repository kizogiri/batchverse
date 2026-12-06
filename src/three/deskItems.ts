import * as THREE from 'three';
import { DeskItemId } from '@/src/types/classroom';

/**
 * Shared geometry & PBR material pool for composite 3D student desk props.
 * Every prop returns a THREE.Group with bottom-center pivot at y = 0 so it sits
 * flush on the wooden desktop surface (deskY + 0.029) with zero floating.
 */
export class DeskItemAssetPool {
  private geometries: THREE.BufferGeometry[] = [];
  private materials: THREE.Material[] = [];

  private trackGeo<T extends THREE.BufferGeometry>(geo: T): T {
    this.geometries.push(geo);
    return geo;
  }

  private trackMat<T extends THREE.Material>(mat: T): T {
    this.materials.push(mat);
    return mat;
  }

  // Shared PBR Materials (varied roughness & metalness)
  private ceramicCream = this.trackMat(
    new THREE.MeshStandardMaterial({ color: '#F6EFE6', roughness: 0.22, metalness: 0.04 })
  );
  private ceramicMug = this.trackMat(
    new THREE.MeshStandardMaterial({ color: '#C85A38', roughness: 0.2, metalness: 0.05 })
  );
  private espressoMat = this.trackMat(
    new THREE.MeshStandardMaterial({ color: '#2A160B', roughness: 0.14, metalness: 0.08 })
  );
  private chromeMat = this.trackMat(
    new THREE.MeshStandardMaterial({ color: '#D4DBE2', roughness: 0.22, metalness: 0.88 })
  );
  private matteCharcoal = this.trackMat(
    new THREE.MeshStandardMaterial({ color: '#1F2429', roughness: 0.52, metalness: 0.18 })
  );
  private leatherPad = this.trackMat(
    new THREE.MeshStandardMaterial({ color: '#14171A', roughness: 0.82, metalness: 0.02 })
  );
  private headphoneAccent = this.trackMat(
    new THREE.MeshStandardMaterial({ color: '#244A3C', roughness: 0.34, metalness: 0.35 })
  );
  private ballWhite = this.trackMat(
    new THREE.MeshStandardMaterial({ color: '#F5F4F0', roughness: 0.46, metalness: 0.02 })
  );
  private ballBlack = this.trackMat(
    new THREE.MeshStandardMaterial({ color: '#1E2022', roughness: 0.56, metalness: 0.04 })
  );
  private oakRingMat = this.trackMat(
    new THREE.MeshStandardMaterial({ color: '#7D4F28', roughness: 0.58, metalness: 0.04 })
  );
  private terracottaMat = this.trackMat(
    new THREE.MeshStandardMaterial({ color: '#B85D3B', roughness: 0.78, metalness: 0.02 })
  );
  private soilMat = this.trackMat(
    new THREE.MeshStandardMaterial({ color: '#382518', roughness: 0.96, metalness: 0.0 })
  );
  private leafDarkMat = this.trackMat(
    new THREE.MeshStandardMaterial({ color: '#2D6A4F', roughness: 0.42, metalness: 0.04 })
  );
  private leafBrightMat = this.trackMat(
    new THREE.MeshStandardMaterial({ color: '#52B788', roughness: 0.38, metalness: 0.04 })
  );
  private bookCoverA = this.trackMat(
    new THREE.MeshStandardMaterial({ color: '#1E3A2F', roughness: 0.72, metalness: 0.04 })
  );
  private bookCoverB = this.trackMat(
    new THREE.MeshStandardMaterial({ color: '#7F232C', roughness: 0.7, metalness: 0.04 })
  );
  private bookCoverC = this.trackMat(
    new THREE.MeshStandardMaterial({ color: '#253D62', roughness: 0.7, metalness: 0.04 })
  );
  private paperBlockMat = this.trackMat(
    new THREE.MeshStandardMaterial({ color: '#F2E9D8', roughness: 0.92, metalness: 0.0 })
  );
  private goldMat = this.trackMat(
    new THREE.MeshStandardMaterial({ color: '#E2B44F', roughness: 0.2, metalness: 0.92 })
  );
  private trophyPlinthMat = this.trackMat(
    new THREE.MeshStandardMaterial({ color: '#462614', roughness: 0.5, metalness: 0.08 })
  );

  // Shared Geometries
  private saucerGeo = this.trackGeo(new THREE.CylinderGeometry(0.11, 0.082, 0.014, 18));
  private mugBodyGeo = this.trackGeo(new THREE.CylinderGeometry(0.066, 0.058, 0.125, 18));
  private mugRimGeo = this.trackGeo(new THREE.TorusGeometry(0.064, 0.006, 8, 18));
  private coffeeSurfaceGeo = this.trackGeo(new THREE.CircleGeometry(0.059, 16));
  private mugHandleGeo = this.trackGeo(new THREE.TorusGeometry(0.038, 0.009, 8, 14, Math.PI));
  private spoonStemGeo = this.trackGeo(new THREE.BoxGeometry(0.11, 0.004, 0.01));
  private spoonBowlGeo = this.trackGeo(new THREE.SphereGeometry(0.015, 10, 8));

  private headbandGeo = this.trackGeo(new THREE.TorusGeometry(0.105, 0.013, 10, 22, Math.PI * 1.06));
  private headbandPadGeo = this.trackGeo(new THREE.TorusGeometry(0.095, 0.011, 8, 16, Math.PI * 0.58));
  private yokeGeo = this.trackGeo(new THREE.CylinderGeometry(0.006, 0.006, 0.044, 8));
  private earcupGeo = this.trackGeo(new THREE.CylinderGeometry(0.048, 0.046, 0.028, 16));
  private earPadGeo = this.trackGeo(new THREE.TorusGeometry(0.042, 0.012, 8, 16));

  private ballRingGeo = this.trackGeo(new THREE.TorusGeometry(0.056, 0.01, 8, 16));
  private ballSphereGeo = this.trackGeo(new THREE.SphereGeometry(0.102, 20, 16));
  private ballPatchGeo = this.trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.008, 5));

  private potSaucerGeo = this.trackGeo(new THREE.CylinderGeometry(0.09, 0.072, 0.014, 16));
  private potBodyGeo = this.trackGeo(new THREE.CylinderGeometry(0.082, 0.062, 0.115, 16));
  private potLipGeo = this.trackGeo(new THREE.TorusGeometry(0.082, 0.011, 8, 16));
  private soilGeo = this.trackGeo(new THREE.CylinderGeometry(0.074, 0.074, 0.012, 14));
  private leafOuterGeo = this.trackGeo(new THREE.ConeGeometry(0.026, 0.09, 7));
  private leafInnerGeo = this.trackGeo(new THREE.ConeGeometry(0.02, 0.068, 7));

  private bookBottomCoverGeo = this.trackGeo(new THREE.BoxGeometry(0.24, 0.034, 0.18));
  private bookBottomPagesGeo = this.trackGeo(new THREE.BoxGeometry(0.228, 0.026, 0.172));
  private bookMidCoverGeo = this.trackGeo(new THREE.BoxGeometry(0.215, 0.03, 0.165));
  private bookMidPagesGeo = this.trackGeo(new THREE.BoxGeometry(0.203, 0.022, 0.156));
  private bookTopCoverGeo = this.trackGeo(new THREE.BoxGeometry(0.19, 0.026, 0.148));
  private bookTopPagesGeo = this.trackGeo(new THREE.BoxGeometry(0.18, 0.019, 0.14));
  private bookmarkGeo = this.trackGeo(new THREE.BoxGeometry(0.018, 0.004, 0.065));

  private plinthBaseGeo = this.trackGeo(new THREE.BoxGeometry(0.115, 0.032, 0.115));
  private plinthStepGeo = this.trackGeo(new THREE.BoxGeometry(0.088, 0.024, 0.088));
  private plaqueGeo = this.trackGeo(new THREE.BoxGeometry(0.068, 0.02, 0.006));
  private stemGeo = this.trackGeo(new THREE.CylinderGeometry(0.014, 0.024, 0.066, 12));
  private cupGeo = this.trackGeo(new THREE.CylinderGeometry(0.062, 0.026, 0.092, 16));
  private cupRimGeo = this.trackGeo(new THREE.TorusGeometry(0.062, 0.006, 8, 16));
  private trophyHandleGeo = this.trackGeo(new THREE.TorusGeometry(0.034, 0.006, 8, 14, Math.PI));

  public buildProp(item: DeskItemId): THREE.Group | null {
    switch (item) {
      case 'coffee':
        return this.buildCoffeeMug();
      case 'headphones':
        return this.buildHeadphones();
      case 'football':
        return this.buildFootball();
      case 'plant':
        return this.buildDeskPlant();
      case 'books':
        return this.buildBookStack();
      case 'trophy':
        return this.buildTrophy();
      case 'notebook':
      default:
        return null;
    }
  }

  private addStaticMesh(
    parent: THREE.Group,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    rx = 0,
    ry = 0,
    rz = 0,
    sx = 1,
    sy = 1,
    sz = 1,
    castShadow = true
  ) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    mesh.scale.set(sx, sy, sz);
    mesh.castShadow = castShadow;
    mesh.receiveShadow = true;
    mesh.matrixAutoUpdate = false;
    mesh.updateMatrix();
    parent.add(mesh);
    return mesh;
  }

  private buildCoffeeMug(): THREE.Group {
    const g = new THREE.Group();
    // 1. Saucer resting flush on y = 0
    this.addStaticMesh(g, this.saucerGeo, this.ceramicCream, 0, 0.007, 0);
    // 2. Ceramic mug body
    this.addStaticMesh(g, this.mugBodyGeo, this.ceramicMug, -0.008, 0.014 + 0.0625, 0);
    // 3. Glazed white mug rim
    this.addStaticMesh(g, this.mugRimGeo, this.ceramicCream, -0.008, 0.139, 0, Math.PI / 2, 0, 0, 1, 1, 1, false);
    // 4. Coffee liquid surface
    this.addStaticMesh(g, this.coffeeSurfaceGeo, this.espressoMat, -0.008, 0.128, 0, -Math.PI / 2, 0, 0, 1, 1, 1, false);
    // 5. Curved handle on +X side
    this.addStaticMesh(g, this.mugHandleGeo, this.ceramicMug, 0.054, 0.078, 0, 0, 0, -Math.PI / 2);
    // 6. Chrome teaspoon resting on saucer edge
    this.addStaticMesh(g, this.spoonStemGeo, this.chromeMat, 0.02, 0.017, 0.072, 0, -0.35, 0, 1, 1, 1, false);
    this.addStaticMesh(g, this.spoonBowlGeo, this.chromeMat, 0.072, 0.018, 0.09, 0, -0.35, 0, 1.25, 0.42, 0.72, false);
    return g;
  }

  private buildHeadphones(): THREE.Group {
    const g = new THREE.Group();
    // Tilted flat-resting studio headphones so earcups sit naturally on desk
    const body = new THREE.Group();
    body.position.set(0, 0.048, 0.02);
    body.rotation.set(Math.PI / 2 - 0.18, 0.25, 0.08);

    // 1. Main headband arch
    this.addStaticMesh(body, this.headbandGeo, this.matteCharcoal, 0, 0.01, 0, 0, 0, -0.09);
    // 2. Inner headband soft leather pad
    this.addStaticMesh(body, this.headbandPadGeo, this.leatherPad, 0, 0.01, 0, 0, 0, Math.PI * 0.21, 1, 1, 1, false);
    // 3-4. Left & right metal adjustment yokes
    this.addStaticMesh(body, this.yokeGeo, this.chromeMat, -0.104, -0.016, 0, 0, 0, 0.1);
    this.addStaticMesh(body, this.yokeGeo, this.chromeMat, 0.104, -0.016, 0, 0, 0, -0.1);
    // 5-6. Left & right earcup outer housings
    this.addStaticMesh(body, this.earcupGeo, this.headphoneAccent, -0.094, -0.052, 0, 0, 0, Math.PI / 2 - 0.2);
    this.addStaticMesh(body, this.earcupGeo, this.headphoneAccent, 0.094, -0.052, 0, 0, 0, -Math.PI / 2 + 0.2);
    // 7-8. Left & right padded ear cushions
    this.addStaticMesh(body, this.earPadGeo, this.leatherPad, -0.078, -0.052, 0, 0, Math.PI / 2, 0.2, 1, 1, 1, false);
    this.addStaticMesh(body, this.earPadGeo, this.leatherPad, 0.078, -0.052, 0, 0, Math.PI / 2, -0.2, 1, 1, 1, false);

    body.matrixAutoUpdate = false;
    body.updateMatrix();
    g.add(body);
    return g;
  }

  private buildFootball(): THREE.Group {
    const g = new THREE.Group();
    // 1. Wooden display ring resting flush at y = 0
    this.addStaticMesh(g, this.ballRingGeo, this.oakRingMat, 0, 0.01, 0, Math.PI / 2, 0, 0);
    // 2. Main white leather ball seated neatly inside ring
    const ballCenterY = 0.106;
    this.addStaticMesh(g, this.ballSphereGeo, this.ballWhite, 0, ballCenterY, 0);

    // 3-8. Six classic pentagon panels placed around the sphere surface
    const dirs: [number, number, number][] = [
      [0, 1, 0],
      [0.86, 0.45, 0.22],
      [-0.86, 0.45, 0.22],
      [0.12, 0.42, 0.9],
      [0.52, 0.25, -0.82],
      [-0.58, 0.22, -0.78],
    ];
    const up = new THREE.Vector3(0, 1, 0);
    const quat = new THREE.Quaternion();
    const euler = new THREE.Euler();

    dirs.forEach(([dx, dy, dz]) => {
      const dir = new THREE.Vector3(dx, dy, dz).normalize();
      quat.setFromUnitVectors(up, dir);
      euler.setFromQuaternion(quat);
      const r = 0.099;
      this.addStaticMesh(
        g,
        this.ballPatchGeo,
        this.ballBlack,
        dir.x * r,
        ballCenterY + dir.y * r,
        dir.z * r,
        euler.x,
        euler.y,
        euler.z,
        1,
        1,
        1,
        false
      );
    });

    return g;
  }

  private buildDeskPlant(): THREE.Group {
    const g = new THREE.Group();
    // 1. Drip saucer
    this.addStaticMesh(g, this.potSaucerGeo, this.terracottaMat, 0, 0.007, 0);
    // 2. Terracotta pot body
    this.addStaticMesh(g, this.potBodyGeo, this.terracottaMat, 0, 0.014 + 0.0575, 0);
    // 3. Rolled pot rim
    this.addStaticMesh(g, this.potLipGeo, this.terracottaMat, 0, 0.124, 0, Math.PI / 2, 0, 0);
    // 4. Soil mound
    this.addStaticMesh(g, this.soilGeo, this.soilMat, 0, 0.122, 0, 0, 0, 0, 1, 1, 1, false);

    // 5-10. Outer succulent leaf ring
    const outerCount = 6;
    for (let i = 0; i < outerCount; i += 1) {
      const angle = (i / outerCount) * Math.PI * 2;
      const lx = Math.cos(angle) * 0.036;
      const lz = Math.sin(angle) * 0.036;
      const leafGroup = new THREE.Group();
      leafGroup.position.set(lx, 0.152, lz);
      leafGroup.rotation.y = -angle;
      leafGroup.rotation.z = -0.62;
      this.addStaticMesh(leafGroup, this.leafOuterGeo, this.leafDarkMat, 0, 0, 0, 0, 0, 0, 1.0, 1.0, 0.55);
      leafGroup.matrixAutoUpdate = false;
      leafGroup.updateMatrix();
      g.add(leafGroup);
    }

    // 11-14. Inner upright bright leaves
    const innerCount = 4;
    for (let i = 0; i < innerCount; i += 1) {
      const angle = (i / innerCount) * Math.PI * 2 + 0.4;
      const lx = Math.cos(angle) * 0.016;
      const lz = Math.sin(angle) * 0.016;
      const leafGroup = new THREE.Group();
      leafGroup.position.set(lx, 0.168, lz);
      leafGroup.rotation.y = -angle;
      leafGroup.rotation.z = -0.26;
      this.addStaticMesh(leafGroup, this.leafInnerGeo, this.leafBrightMat, 0, 0, 0, 0, 0, 0, 0.9, 1.0, 0.55);
      leafGroup.matrixAutoUpdate = false;
      leafGroup.updateMatrix();
      g.add(leafGroup);
    }

    return g;
  }

  private buildBookStack(): THREE.Group {
    const g = new THREE.Group();
    // Bottom emerald book
    this.addStaticMesh(g, this.bookBottomCoverGeo, this.bookCoverA, 0, 0.017, 0, 0, 0.08, 0);
    this.addStaticMesh(g, this.bookBottomPagesGeo, this.paperBlockMat, 0.008, 0.017, 0.002, 0, 0.08, 0, 1, 1, 1, false);

    // Middle crimson book slightly rotated
    this.addStaticMesh(g, this.bookMidCoverGeo, this.bookCoverB, -0.004, 0.034 + 0.015, 0.004, 0, -0.14, 0);
    this.addStaticMesh(g, this.bookMidPagesGeo, this.paperBlockMat, 0.004, 0.034 + 0.015, 0.006, 0, -0.14, 0, 1, 1, 1, false);

    // Top navy book
    this.addStaticMesh(g, this.bookTopCoverGeo, this.bookCoverC, 0.005, 0.064 + 0.013, -0.003, 0, 0.22, 0);
    this.addStaticMesh(g, this.bookTopPagesGeo, this.paperBlockMat, 0.012, 0.064 + 0.013, -0.001, 0, 0.22, 0, 1, 1, 1, false);

    // Protruding gold satin bookmark ribbon
    this.addStaticMesh(g, this.bookmarkGeo, this.goldMat, 0.015, 0.077, 0.078, 0.16, 0.22, 0, 1, 1, 1, false);

    return g;
  }

  private buildTrophy(): THREE.Group {
    const g = new THREE.Group();
    // 1. Mahogany plinth base
    this.addStaticMesh(g, this.plinthBaseGeo, this.trophyPlinthMat, 0, 0.016, 0);
    // 2. Stepped wooden collar
    this.addStaticMesh(g, this.plinthStepGeo, this.trophyPlinthMat, 0, 0.032 + 0.012, 0);
    // 3. Engraved front brass plaque
    this.addStaticMesh(g, this.plaqueGeo, this.goldMat, 0, 0.017, 0.058, 0, 0, 0, 1, 1, 1, false);
    // 4. Gold stem
    this.addStaticMesh(g, this.stemGeo, this.goldMat, 0, 0.056 + 0.033, 0);
    // 5. Gold chalice cup
    this.addStaticMesh(g, this.cupGeo, this.goldMat, 0, 0.122 + 0.046, 0);
    // 6. Rolled gold cup lip
    this.addStaticMesh(g, this.cupRimGeo, this.goldMat, 0, 0.214, 0, Math.PI / 2, 0, 0, 1, 1, 1, false);
    // 7-8. Left & right curved trophy handles
    this.addStaticMesh(g, this.trophyHandleGeo, this.goldMat, 0.054, 0.172, 0, 0, 0, -Math.PI / 2);
    this.addStaticMesh(g, this.trophyHandleGeo, this.goldMat, -0.054, 0.172, 0, 0, 0, Math.PI / 2);
    return g;
  }

  public dispose() {
    this.geometries.forEach((g) => g.dispose());
    this.materials.forEach((m) => m.dispose());
    this.geometries = [];
    this.materials = [];
  }
}
