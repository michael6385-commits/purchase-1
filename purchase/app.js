// ==========================================================================
// LuxKit 3D Landing Page - Three.js & Animation Logic
// ==========================================================================

// --- 1. Data Store for Showcase Kits ---
const kitsData = [
    {
        index: 0,
        badge: "Birthday Edition",
        title: "Celestial Birthday",
        description: "Transform birthdays into an otherworldly celebration. Our celestial birthday kit features glowing bioluminescent balloon modules, personalized star-map centerpieces, and holographic table settings.",
        features: ["Bioluminescent balloon modules", "Holographic table settings", "Star-map centerpieces"],
        price: "$299",
        color: "#ff6b8b",
        colorRGB: "255, 107, 139",
        whatsappMsg: "Hi LuxKit! I am interested in ordering the Celestial Birthday Kit. Please share availability and customisation options."
    },
    {
        index: 1,
        badge: "Hotel Edition",
        title: "Grand Hotel Suite",
        description: "Imbue your hospitality spaces with timeless luxury. This collection features gold-threaded velvet backdrops, warm-glow minimal floor pillars, and custom room directories.",
        features: ["Gold-threaded velvet backdrops", "Minimal floor pillars", "Brass finish accessories"],
        price: "$699",
        color: "#dfb15b",
        colorRGB: "223, 177, 91",
        whatsappMsg: "Hi LuxKit! I would love to get a quote for the Grand Hotel Suite Kit. We have an upcoming renovation/event."
    },
    {
        index: 2,
        badge: "Wedding Edition",
        title: "Enchanted Union",
        description: "A romance written in design. Our wedding showcase integrates an arched mesh metal pergola, cascading silk petal systems, and ambient pillar lighting for high-end ceremonies.",
        features: ["Arched metal pergola", "Cascading silk petals", "Dimmable warm spotlights"],
        price: "$1,299",
        color: "#ffd1dc",
        colorRGB: "255, 209, 220",
        whatsappMsg: "Hi LuxKit! I'm planning a wedding and want to inquire about the Enchanted Union Kit. Let's discuss dates!"
    },
    {
        index: 3,
        badge: "Restaurant Edition",
        title: "Bistro Gastronomique",
        description: "Craft an intimate dining experience with bistro aesthetics. This kit offers industrial-chic table partitions, slate slate-textured charger plates, and warm overhead candle clusters.",
        features: ["Industrial-chic partitions", "Slate-textured plates", "Warm overhead candle clusters"],
        price: "$499",
        color: "#e056fd",
        colorRGB: "224, 86, 253",
        whatsappMsg: "Hi LuxKit! I want to order the Bistro Gastronomique Kit for my restaurant setup. Please share catalog."
    },
    {
        index: 4,
        badge: "Festival Edition",
        title: "Neon Carnival Stage",
        description: "Immerse attendees in electric soundwaves and light. Features modular glowing pyramid backdrops, moving-head lighting trusses, and a synchronized audio-reactive laser framework.",
        features: ["Modular glowing pyramids", "Moving-head light trusses", "Reactive laser framework"],
        price: "$1,899",
        color: "#9b59b6",
        colorRGB: "155, 89, 182",
        whatsappMsg: "Hi LuxKit! I am interested in booking/ordering the Neon Carnival Stage Kit for our upcoming festival."
    }
];

// --- 2. State & Scene Configuration ---
let activeIndex = 0;
let scene, camera, renderer, controls;
let mainPedestal;
let kitGroups = [];
let particlesGeometry, particlesMaterial, particlesMesh;
let spotlight;
let isTransitioning = false;

// Native Lerp Targets for Transition Animations (No GSAP)
let targetCameraPosition = new THREE.Vector3(0, 2.2, 9.5);
let targetSpotlightColor = new THREE.Color(kitsData[activeIndex].color);
let targetPedestalRotation = 0;
let introAnimationActive = true;

const container = document.getElementById('canvas-container');

// --- 3. Initialize Three.js Scene ---
function initThree() {
    // A. Scene setup
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x090a0f, 0.035);

    // B. Camera Setup
    camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    // Start far/high for intro fly-in
    camera.position.set(0, 15, 28);

    // C. WebGL Renderer Setup
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    container.appendChild(renderer.domElement);

    // D. Orbit Controls
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxPolarAngle = Math.PI / 2 - 0.05; // Prevents camera going below floor
    controls.minDistance = 6;
    controls.maxDistance = 15;
    controls.enablePan = false;
    controls.enabled = false; // Disable controls during intro

    // E. Lighting System
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(5, 10, 7);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.bias = -0.001;
    scene.add(dirLight);

    spotlight = new THREE.SpotLight(0xff6b8b, 5, 20, Math.PI / 4, 0.5, 1);
    spotlight.position.set(0, 8, 0);
    spotlight.castShadow = true;
    scene.add(spotlight);

    // F. The Base Pedestal / Showcase Platform
    createPedestal();

    // G. Create Theme Kit Groups
    createThemeKits();

    // H. Create Floating Particle System
    createParticles();

    // I. Window Resize handler
    window.addEventListener('resize', onWindowResize);

    // J. Initial Page Update
    updateUIElements(activeIndex);
}

// --- 4. Geometry Creators ---

function createPedestal() {
    // Master Pedestal Group that will rotate to transition themes
    mainPedestal = new THREE.Group();
    mainPedestal.position.y = -1.8;
    scene.add(mainPedestal);

    // Physical base plate
    const baseGeo = new THREE.CylinderGeometry(4.5, 4.8, 0.3, 64);
    const baseMat = new THREE.MeshStandardMaterial({
        color: 0x141622,
        roughness: 0.2,
        metalness: 0.8
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.receiveShadow = true;
    mainPedestal.add(baseMesh);

    // Glowing inner ring
    const ringGeo = new THREE.TorusGeometry(4.2, 0.08, 16, 100);
    const ringMat = new THREE.MeshBasicMaterial({
        color: 0xff6b8b,
        transparent: true,
        opacity: 0.8
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    ringMesh.position.y = 0.16;
    mainPedestal.add(ringMesh);
    
    // Save ring reference on mainPedestal to update color on transition
    mainPedestal.glowRing = ringMesh;
}

function createThemeKits() {
    // Radius where kits are positioned around the pedestal center
    const radius = 0; // We place them all in the center but scale/hide the inactive ones, OR stack them.
    // Placing them in the center is best for orbit controls so we rotate the ACTIVE kit group and morph it.
    // Alternatively, let's create a separate group for each kit, and stack them at position (0, 0.2, 0).
    // During transitions, we fade-out/scale-down the inactive, and scale-up the active.

    // 1. Birthday Kit
    const birthdayGroup = new THREE.Group();
    birthdayGroup.position.set(0, 0.15, 0);
    
    // Birthday Cake
    const cakeBottomGeo = new THREE.CylinderGeometry(1.2, 1.2, 0.6, 32);
    const cakeBottomMat = new THREE.MeshStandardMaterial({ color: 0xff7675, roughness: 0.4 });
    const cakeBottom = new THREE.Mesh(cakeBottomGeo, cakeBottomMat);
    cakeBottom.position.y = 0.3;
    cakeBottom.castShadow = true;
    cakeBottom.receiveShadow = true;
    birthdayGroup.add(cakeBottom);

    const cakeTopGeo = new THREE.CylinderGeometry(0.8, 0.8, 0.5, 32);
    const cakeTopMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
    const cakeTop = new THREE.Mesh(cakeTopGeo, cakeTopMat);
    cakeTop.position.y = 0.85;
    cakeTop.castShadow = true;
    birthdayGroup.add(cakeTop);

    // Candles
    for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2;
        const candleGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.3, 8);
        const candleMat = new THREE.MeshStandardMaterial({ color: 0x74b9ff });
        const candle = new THREE.Mesh(candleGeo, candleMat);
        
        const r = 0.5;
        candle.position.set(Math.cos(angle) * r, 1.2, Math.sin(angle) * r);
        candle.castShadow = true;
        birthdayGroup.add(candle);

        // Flame
        const flameGeo = new THREE.ConeGeometry(0.03, 0.1, 8);
        const flameMat = new THREE.MeshBasicMaterial({ color: 0xffd32a });
        const flame = new THREE.Mesh(flameGeo, flameMat);
        flame.position.y = 0.2;
        candle.add(flame);
    }

    // Balloons
    const colors = [0xff7675, 0x74b9ff, 0x55efc4, 0xffeaa7];
    const balloonPositions = [
        { x: -1.3, y: 1.8, z: -0.6, color: 0xff7675 },
        { x: 1.2, y: 2.1, z: -0.5, color: 0x74b9ff },
        { x: -0.6, y: 2.3, z: 1.1, color: 0x55efc4 },
        { x: 0.9, y: 1.9, z: 0.9, color: 0xffeaa7 }
    ];

    balloonPositions.forEach(bp => {
        const balGroup = new THREE.Group();
        balGroup.position.set(bp.x, 0, bp.z);

        // Balloon Sphere
        const balGeo = new THREE.SphereGeometry(0.4, 16, 16);
        balGeo.scale(1, 1.25, 1); // Stretched sphere
        const balMat = new THREE.MeshStandardMaterial({
            color: bp.color,
            roughness: 0.1,
            metalness: 0.2,
            transparent: true,
            opacity: 0.95
        });
        const balMesh = new THREE.Mesh(balGeo, balMat);
        balMesh.position.y = bp.y;
        balMesh.castShadow = true;
        balGroup.add(balMesh);

        // Balloon String (line)
        const points = [];
        points.push(new THREE.Vector3(0, 0, 0));
        points.push(new THREE.Vector3(0, bp.y - 0.5, 0));
        const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
        const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 });
        const stringLine = new THREE.Line(lineGeo, lineMat);
        balGroup.add(stringLine);

        birthdayGroup.add(balGroup);
    });

    // Floating confetti particles inside Birthday group
    const confettiCount = 50;
    const confettiGeo = new THREE.BoxGeometry(0.06, 0.06, 0.01);
    for (let i = 0; i < confettiCount; i++) {
        const confMat = new THREE.MeshStandardMaterial({
            color: colors[Math.floor(Math.random() * colors.length)],
            roughness: 0.5
        });
        const conf = new THREE.Mesh(confGeo, confMat);
        conf.position.set(
            (Math.random() - 0.5) * 3,
            Math.random() * 3,
            (Math.random() - 0.5) * 3
        );
        conf.rotation.set(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
        );
        birthdayGroup.add(conf);
    }

    mainPedestal.add(birthdayGroup);
    kitGroups.push(birthdayGroup);

    // 2. Hotel Kit
    const hotelGroup = new THREE.Group();
    hotelGroup.position.set(0, 0.15, 0);
    hotelGroup.scale.set(0, 0, 0); // Hide initially

    // Luxury screen backdrop
    const screenGeo = new THREE.BoxGeometry(2.4, 3, 0.08);
    const screenMat = new THREE.MeshStandardMaterial({
        color: 0x1d212b,
        roughness: 0.5,
        metalness: 0.6
    });
    const screen = new THREE.Mesh(screenGeo, screenMat);
    screen.position.set(0, 1.5, -1.2);
    screen.castShadow = true;
    hotelGroup.add(screen);

    // Gold frame border for backdrop
    const frameGeo = new THREE.BoxGeometry(2.5, 3.1, 0.1);
    const frameMat = new THREE.MeshStandardMaterial({
        color: 0xdfb15b,
        roughness: 0.1,
        metalness: 0.9
    });
    const frame = new THREE.Mesh(frameGeo, frameMat);
    frame.position.set(0, 1.5, -1.25);
    hotelGroup.add(frame);

    // Hotel Bedside Table/Pedestal
    const tableGeo = new THREE.CylinderGeometry(0.8, 0.8, 1, 32);
    const tableMat = new THREE.MeshStandardMaterial({
        color: 0x10131a,
        roughness: 0.3,
        metalness: 0.7
    });
    const table = new THREE.Mesh(tableGeo, tableMat);
    table.position.set(0, 0.5, 0);
    table.castShadow = true;
    table.receiveShadow = true;
    hotelGroup.add(table);

    // Gold trim on table
    const trimGeo = new THREE.TorusGeometry(0.81, 0.02, 8, 32);
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xdfb15b, metalness: 0.9, roughness: 0.1 });
    const trim = new THREE.Mesh(trimGeo, trimMat);
    trim.rotation.x = Math.PI / 2;
    trim.position.set(0, 0.99, 0);
    hotelGroup.add(trim);

    // Designer Lamp
    const lampStemGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.8, 16);
    const lampStem = new THREE.Mesh(lampStemGeo, trimMat);
    lampStem.position.set(0, 1.4, 0);
    hotelGroup.add(lampStem);

    const lampShadeGeo = new THREE.CylinderGeometry(0.3, 0.4, 0.35, 16, 1, true);
    const lampShadeMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.8,
        emissive: 0xdfb15b,
        emissiveIntensity: 0.8,
        side: THREE.DoubleSide
    });
    const lampShade = new THREE.Mesh(lampShadeGeo, lampShadeMat);
    lampShade.position.set(0, 1.8, 0);
    hotelGroup.add(lampShade);

    // Small Golden Key object resting on table
    const keyGroup = new THREE.Group();
    keyGroup.position.set(-0.3, 1.02, 0.2);
    keyGroup.rotation.set(Math.PI / 2, 0, Math.PI / 4);

    const keyRingGeo = new THREE.TorusGeometry(0.08, 0.02, 8, 16);
    const keyRing = new THREE.Mesh(keyRingGeo, trimMat);
    keyRing.castShadow = true;
    keyGroup.add(keyRing);

    const keyShaftGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.25, 8);
    const keyShaft = new THREE.Mesh(keyShaftGeo, trimMat);
    keyShaft.position.y = -0.18;
    keyShaft.castShadow = true;
    keyGroup.add(keyShaft);

    hotelGroup.add(keyGroup);

    mainPedestal.add(hotelGroup);
    kitGroups.push(hotelGroup);

    // 3. Wedding Kit
    const weddingGroup = new THREE.Group();
    weddingGroup.position.set(0, 0.15, 0);
    weddingGroup.scale.set(0, 0, 0); // Hide initially

    // Circular floral arch background
    const archGeo = new THREE.TorusGeometry(1.8, 0.08, 16, 64);
    const archMat = new THREE.MeshStandardMaterial({
        color: 0xf5f6fa,
        roughness: 0.6
    });
    const arch = new THREE.Mesh(archGeo, archMat);
    arch.position.set(0, 1.6, -0.6);
    arch.castShadow = true;
    weddingGroup.add(arch);

    // Intertwined Rings
    const ring1Geo = new THREE.TorusGeometry(0.4, 0.05, 12, 48);
    const goldMat = new THREE.MeshStandardMaterial({
        color: 0xffd700,
        metalness: 0.9,
        roughness: 0.05
    });
    const ring1 = new THREE.Mesh(ring1Geo, goldMat);
    ring1.position.set(-0.22, 1.2, 0);
    ring1.rotation.set(0.3, 0.5, 0.2);
    ring1.castShadow = true;
    weddingGroup.add(ring1);

    const ring2 = new THREE.Mesh(ring1Geo, goldMat);
    ring2.position.set(0.22, 1.25, 0.15);
    ring2.rotation.set(-0.3, -0.5, 0.4);
    ring2.castShadow = true;
    weddingGroup.add(ring2);

    // Pillars / Columns
    const colGeo = new THREE.CylinderGeometry(0.3, 0.35, 1.4, 32);
    const colMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.7
    });
    const colLeft = new THREE.Mesh(colGeo, colMat);
    colLeft.position.set(-1.4, 0.7, -0.2);
    colLeft.castShadow = true;
    colLeft.receiveShadow = true;
    weddingGroup.add(colLeft);

    const colRight = colLeft.clone();
    colRight.position.x = 1.4;
    weddingGroup.add(colRight);

    // Flower buds on columns (simplified spheres)
    const flowerColors = [0xffd1dc, 0xffffff, 0xffb7b2];
    for (let j = 0; j < 12; j++) {
        const flGeo = new THREE.SphereGeometry(0.12, 8, 8);
        const flMat = new THREE.MeshStandardMaterial({
            color: flowerColors[j % flowerColors.length],
            roughness: 0.6
        });
        const flower = new THREE.Mesh(flGeo, flMat);
        
        // Random placement atop left and right columns
        const isLeft = Math.random() > 0.5;
        const baseX = isLeft ? -1.4 : 1.4;
        flower.position.set(
            baseX + (Math.random() - 0.5) * 0.4,
            1.45 + Math.random() * 0.1,
            -0.2 + (Math.random() - 0.5) * 0.4
        );
        weddingGroup.add(flower);
    }

    // Falling rose petals particles inside wedding group
    const petalsCount = 40;
    const petalGeo = new THREE.BoxGeometry(0.08, 0.08, 0.005);
    const petalMat = new THREE.MeshStandardMaterial({
        color: 0xffd1dc,
        roughness: 0.8
    });
    for (let i = 0; i < petalsCount; i++) {
        const petal = new THREE.Mesh(petalGeo, petalMat);
        petal.position.set(
            (Math.random() - 0.5) * 4,
            Math.random() * 3,
            (Math.random() - 0.5) * 4
        );
        petal.rotation.set(
            Math.random() * Math.PI,
            Math.random() * Math.PI,
            Math.random() * Math.PI
        );
        weddingGroup.add(petal);
    }

    mainPedestal.add(weddingGroup);
    kitGroups.push(weddingGroup);

    // 4. Restaurant Kit
    const restaurantGroup = new THREE.Group();
    restaurantGroup.position.set(0, 0.15, 0);
    restaurantGroup.scale.set(0, 0, 0); // Hide initially

    // Circular Dining Table Plate
    const plateGeo = new THREE.CylinderGeometry(1.6, 1.6, 0.05, 64);
    const plateMat = new THREE.MeshStandardMaterial({
        color: 0x2c3a2f, // Slate green
        roughness: 0.8,
        metalness: 0.1
    });
    const plate = new THREE.Mesh(plateGeo, plateMat);
    plate.position.y = 0.1;
    plate.receiveShadow = true;
    restaurantGroup.add(plate);

    // Plate rim
    const rimPlateGeo = new THREE.TorusGeometry(1.58, 0.03, 8, 64);
    const rimPlateMat = new THREE.MeshStandardMaterial({ color: 0xdfb15b, metalness: 0.9, roughness: 0.15 });
    const rimPlate = new THREE.Mesh(rimPlateGeo, rimPlateMat);
    rimPlate.rotation.x = Math.PI / 2;
    rimPlate.position.y = 0.13;
    restaurantGroup.add(rimPlate);

    // Cloche (Serving Dome)
    const clocheGroup = new THREE.Group();
    clocheGroup.position.set(0, 0.15, 0);

    const domeGeo = new THREE.SphereGeometry(0.8, 32, 32, 0, Math.PI * 2, 0, Math.PI / 2);
    const clocheMat = new THREE.MeshStandardMaterial({
        color: 0xecf0f1,
        roughness: 0.1,
        metalness: 0.95
    });
    const dome = new THREE.Mesh(domeGeo, clocheMat);
    dome.castShadow = true;
    clocheGroup.add(dome);

    // Dome Handle
    const handleGeo = new THREE.TorusGeometry(0.12, 0.03, 8, 16);
    const handle = new THREE.Mesh(handleGeo, clocheMat);
    handle.position.y = 0.82;
    clocheGroup.add(handle);

    restaurantGroup.add(clocheGroup);

    // Cutlery (Knife & Fork)
    const knifeGroup = new THREE.Group();
    knifeGroup.position.set(-1.1, 0.13, 0);
    knifeGroup.rotation.y = Math.PI / 2;

    const bladeGeo = new THREE.BoxGeometry(0.04, 0.01, 0.8);
    const blade = new THREE.Mesh(bladeGeo, clocheMat);
    knifeGroup.add(blade);

    const handleCutleryGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.4, 8);
    const handleCutleryMat = new THREE.MeshStandardMaterial({ color: 0x2c3e50, roughness: 0.4 });
    const knifeHandle = new THREE.Mesh(handleCutleryGeo, handleCutleryMat);
    knifeHandle.rotation.x = Math.PI / 2;
    knifeHandle.position.z = 0.5;
    knifeGroup.add(knifeHandle);

    restaurantGroup.add(knifeGroup);

    const forkGroup = new THREE.Group();
    forkGroup.position.set(1.1, 0.13, 0);
    forkGroup.rotation.y = -Math.PI / 2;

    const forkProngGeo = new THREE.BoxGeometry(0.08, 0.01, 0.7);
    const forkProng = new THREE.Mesh(forkProngGeo, clocheMat);
    forkGroup.add(forkProng);

    const forkHandle = knifeHandle.clone();
    forkGroup.add(forkHandle);

    restaurantGroup.add(forkGroup);

    // Glass of Wine
    const glassGroup = new THREE.Group();
    glassGroup.position.set(-0.7, 0.13, -0.7);

    const glassBaseGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.02, 16);
    const glassBase = new THREE.Mesh(glassBaseGeo, clocheMat);
    glassBase.castShadow = true;
    glassGroup.add(glassBase);

    const glassStemGeo = new THREE.CylinderGeometry(0.018, 0.018, 0.5, 8);
    const glassStem = new THREE.Mesh(glassStemGeo, clocheMat);
    glassStem.position.y = 0.25;
    glassGroup.add(glassStem);

    const glassBowlGeo = new THREE.CylinderGeometry(0.25, 0.15, 0.4, 16, 1, true);
    const glassBowlMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.4,
        roughness: 0.1
    });
    const glassBowl = new THREE.Mesh(glassBowlGeo, glassBowlMat);
    glassBowl.position.y = 0.6;
    glassGroup.add(glassBowl);

    const wineGeo = new THREE.CylinderGeometry(0.23, 0.16, 0.25, 16);
    const wineMat = new THREE.MeshStandardMaterial({
        color: 0x7c0a02,
        roughness: 0.1
    });
    const wine = new THREE.Mesh(wineGeo, wineMat);
    wine.position.y = 0.52;
    glassGroup.add(wine);

    restaurantGroup.add(glassGroup);

    mainPedestal.add(restaurantGroup);
    kitGroups.push(restaurantGroup);

    // 5. Festival Kit
    const festivalGroup = new THREE.Group();
    festivalGroup.position.set(0, 0.15, 0);
    festivalGroup.scale.set(0, 0, 0); // Hide initially

    // Stage Pillars
    const trussMaterial = new THREE.MeshStandardMaterial({
        color: 0x2c3e50,
        roughness: 0.4,
        metalness: 0.8,
        wireframe: true
    });
    const trussGeo = new THREE.CylinderGeometry(0.12, 0.12, 2.5, 8);
    
    const trussLeft = new THREE.Mesh(trussGeo, trussMaterial);
    trussLeft.position.set(-1.8, 1.25, -1);
    festivalGroup.add(trussLeft);

    const trussRight = trussLeft.clone();
    trussRight.position.x = 1.8;
    festivalGroup.add(trussRight);

    const trussTopGeo = new THREE.CylinderGeometry(0.12, 0.12, 3.6, 8);
    const trussTop = new THREE.Mesh(trussTopGeo, trussMaterial);
    trussTop.rotation.z = Math.PI / 2;
    trussTop.position.set(0, 2.5, -1);
    festivalGroup.add(trussTop);

    // Glowing Neon Pyramids
    const pyramidCount = 3;
    const pyramidMat = new THREE.MeshStandardMaterial({
        color: 0x9b59b6,
        roughness: 0.2,
        metalness: 0.5,
        emissive: 0x8e44ad,
        emissiveIntensity: 0.5
    });

    for (let i = 0; i < pyramidCount; i++) {
        const pyrGeo = new THREE.ConeGeometry(0.7, 1.2, 4);
        const pyr = new THREE.Mesh(pyrGeo, pyramidMat);
        pyr.rotation.y = Math.PI / 4;
        pyr.position.set(
            (i - 1) * 1.3,
            0.6,
            -0.5
        );
        pyr.castShadow = true;
        festivalGroup.add(pyr);
    }

    // Laser Light Beam cylinders (semi-transparent emissive lines)
    const beamColors = [0x9b59b6, 0x00d2d3, 0xff7675];
    for (let i = 0; i < 5; i++) {
        const beamGeo = new THREE.CylinderGeometry(0.015, 0.05, 10, 8);
        const beamMat = new THREE.MeshBasicMaterial({
            color: beamColors[i % beamColors.length],
            transparent: true,
            opacity: 0.35
        });
        const beam = new THREE.Mesh(beamGeo, beamMat);
        beam.position.set((i - 2) * 0.9, 4.5, -1);
        beam.rotation.z = (Math.random() - 0.5) * 0.4;
        beam.rotation.x = (Math.random() - 0.5) * 0.3;
        festivalGroup.add(beam);
    }

    mainPedestal.add(festivalGroup);
    kitGroups.push(festivalGroup);
}

function createParticles() {
    // Shared Particle Cloud
    const particleCount = 200;
    particlesGeometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = [];

    for (let i = 0; i < particleCount; i++) {
        // Positions spread around the stage
        positions[i * 3] = (Math.random() - 0.5) * 12;     // X
        positions[i * 3 + 1] = Math.random() * 6 - 1.5;    // Y
        positions[i * 3 + 2] = (Math.random() - 0.5) * 12; // Z

        velocities.push({
            x: (Math.random() - 0.5) * 0.005,
            y: (Math.random() * 0.006) + 0.003,
            z: (Math.random() - 0.5) * 0.005
        });
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Custom Canvas Texture for beautiful soft glowing spheres
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 16;
    pCanvas.height = 16;
    const pCtx = pCanvas.getContext('2d');
    const grad = pCtx.createRadialGradient(8, 8, 0, 8, 8, 8);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    pCtx.fillStyle = grad;
    pCtx.fillRect(0, 0, 16, 16);
    const particleTexture = new THREE.CanvasTexture(pCanvas);

    particlesMaterial = new THREE.PointsMaterial({
        size: 0.15,
        map: particleTexture,
        transparent: true,
        opacity: 0.6,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        color: new THREE.Color(kitsData[activeIndex].color)
    });

    particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    // Save velocity info to access inside the animation loop
    particlesMesh.userData = { velocities };
}

// --- 5. Navigation & Transition Mechanics ---

function switchTheme(newIndex) {
    if (newIndex === activeIndex || isTransitioning) return;
    
    isTransitioning = true;
    const prevIndex = activeIndex;
    activeIndex = newIndex;

    const data = kitsData[activeIndex];
    
    // A. Update Active State in Theme Panel
    document.querySelectorAll('.theme-opt').forEach((btn, idx) => {
        if (idx === activeIndex) btn.classList.add('active');
        else btn.classList.remove('active');
    });

    // B. Fade out current UI elements & Fade in new elements using CSS transitions
    const panel = document.querySelector('.details-panel');
    if (panel) {
        panel.classList.add('fade-out-text');
        setTimeout(() => {
            updateUIElements(activeIndex);
            panel.classList.remove('fade-out-text');
            isTransitioning = false;
        }, 300);
    } else {
        updateUIElements(activeIndex);
        isTransitioning = false;
    }

    // C. Set animation lerp targets (processed in the animate() loop)
    targetSpotlightColor.set(data.color);
    targetPedestalRotation += Math.PI / 2; // Spin the pedestal to transition

    // D. CSS Accent Color update (stays native and instant)
    document.documentElement.style.setProperty('--theme-color', data.color);
    document.documentElement.style.setProperty('--theme-color-rgb', data.colorRGB);
}

function updateUIElements(idx) {
    const data = kitsData[idx];
    
    document.getElementById('kit-badge').textContent = data.badge;
    document.getElementById('kit-title').textContent = data.title;
    document.getElementById('kit-description').textContent = data.description;
    
    // Update features list
    document.getElementById('feat-1').textContent = data.features[0];
    document.getElementById('feat-2').textContent = data.features[1];
    document.getElementById('feat-3').textContent = data.features[2];

    // Price
    document.getElementById('kit-price').textContent = data.price;

    // Prefill WhatsApp CTA message
    const formattedMsg = encodeURIComponent(data.whatsappMsg);
    const whatsappUrl = `https://wa.me/1234567890?text=${formattedMsg}`;
    
    // Bind all WhatsApp CTAs on page
    document.querySelectorAll('.whatsapp-cta').forEach(btn => {
        btn.setAttribute('href', whatsappUrl);
    });
}

// --- 6. Interaction & Parallax Logic ---

// Parallax mouse follow effect (gentle scene rotation on hover/move)
let targetMouseX = 0, targetMouseY = 0;
let mouseX = 0, mouseY = 0;

window.addEventListener('mousemove', (e) => {
    // Normalize coordinates (-1 to +1)
    targetMouseX = (e.clientX / window.innerWidth) * 2 - 1;
    targetMouseY = -(e.clientY / window.innerHeight) * 2 + 1;
});

// Setup click handlers for buttons
function setupEventListeners() {
    // Theme options side controller
    document.querySelectorAll('.theme-opt').forEach((btn) => {
        btn.addEventListener('click', () => {
            const index = parseInt(btn.getAttribute('data-index'));
            switchTheme(index);
        });
    });

    // Navigation links (Standard HTML scrolling)
    document.querySelectorAll('.nav-links a').forEach((link) => {
        link.addEventListener('click', (e) => {
            const href = link.getAttribute('href');
            if (href.startsWith('#')) {
                // Update active navigation link styling
                document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));
                link.classList.add('active');
            }
        });
    });

    // Footer theme quick-links
    document.querySelectorAll('.footer-theme-link').forEach((link) => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const index = parseInt(link.getAttribute('data-index'));
            switchTheme(index);
            // Scroll smoothly to showcase section in 2D document
            const showcaseSection = document.getElementById('showcase');
            if (showcaseSection) {
                showcaseSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Quick direct order header button
    document.getElementById('direct-order-btn').addEventListener('click', (e) => {
        e.preventDefault();
        const data = kitsData[activeIndex];
        const formattedMsg = encodeURIComponent(`Hi LuxKit! I want to quickly order a package for the "${data.title}" kit!`);
        window.open(`https://wa.me/1234567890?text=${formattedMsg}`, '_blank');
    });
}

// // --- 7. Animation Loop ---

function animate(time) {
    requestAnimationFrame(animate);

    // A. Update OrbitControls
    if (controls.enabled) {
        controls.update();
    }

    // B. Parallax interpolation (lerp)
    mouseX += (targetMouseX - mouseX) * 0.05;
    mouseY += (targetMouseY - mouseY) * 0.05;
    
    // Apply mouse parallax to the pedestal/kits group, but keep controls rotation unaffected
    mainPedestal.rotation.x = mouseY * 0.08;
    mainPedestal.rotation.z = -mouseX * 0.08;

    // C. Transition Lerps (GSAP Replacement)
    if (introAnimationActive) {
        // Intro Camera Fly-In
        camera.position.lerp(targetCameraPosition, 0.04);
        
        // Pedestal rise & scale up
        mainPedestal.position.y += (-1.8 - mainPedestal.position.y) * 0.04;
        mainPedestal.scale.x += (1.0 - mainPedestal.scale.x) * 0.04;
        mainPedestal.scale.y += (1.0 - mainPedestal.scale.y) * 0.04;
        mainPedestal.scale.z += (1.0 - mainPedestal.scale.z) * 0.04;
        
        // Spin pedestal into place
        mainPedestal.rotation.y += (targetPedestalRotation - mainPedestal.rotation.y) * 0.03;

        // Check if intro is practically finished
        if (camera.position.distanceTo(targetCameraPosition) < 0.1 && mainPedestal.position.y > -1.9) {
            introAnimationActive = false;
            controls.enabled = true;
        }
    } else {
        // Normal showcase lerps
        mainPedestal.rotation.y += (targetPedestalRotation - mainPedestal.rotation.y) * 0.06;
    }

    // Lerp kit scale transitions
    kitGroups.forEach((group, idx) => {
        const targetScale = idx === activeIndex && !introAnimationActive ? 1.0 : 0.001;
        group.scale.x += (targetScale - group.scale.x) * 0.08;
        group.scale.y += (targetScale - group.scale.y) * 0.08;
        group.scale.z += (targetScale - group.scale.z) * 0.08;
    });

    // Lerp spotlight and glow colors
    spotlight.color.lerp(targetSpotlightColor, 0.05);
    mainPedestal.glowRing.material.color.lerp(targetSpotlightColor, 0.05);
    particlesMaterial.color.lerp(targetSpotlightColor, 0.05);

    // D. Micro-animations of internal kit shapes
    if (activeIndex === 0) {
        // Birthday: rotate balloons and drift confetti
        kitGroups[0].children.forEach((child) => {
            if (child.type === "Group") {
                // Balloon group
                child.rotation.y = Math.sin(time * 0.001 + child.position.x) * 0.1;
                child.position.y = Math.sin(time * 0.0015 + child.position.z) * 0.05;
            } else if (child.geometry && child.geometry.type === "BoxGeometry") {
                // Confetti particle
                child.rotation.x += 0.01;
                child.rotation.y += 0.02;
                child.position.y -= 0.008;
                if (child.position.y < -0.5) child.position.y = 2.5; // Reset height
            }
        });
    } else if (activeIndex === 1) {
        // Hotel: slow rotate screen or key
        const hotelPGroup = kitGroups[1];
        hotelPGroup.children.forEach(child => {
            if (child.type === "Group") {
                // Key ring
                child.rotation.y += 0.015;
            }
        });
    } else if (activeIndex === 2) {
        // Wedding: slow rotate rings & drop rose petals
        const weddingPGroup = kitGroups[2];
        weddingPGroup.children.forEach(child => {
            if (child.geometry && child.geometry.type === "TorusGeometry" && child.geometry.parameters.radius < 1.0) {
                // Ring floating
                child.position.y = (child.position.x < 0 ? 1.2 : 1.25) + Math.sin(time * 0.002) * 0.04;
            } else if (child.geometry && child.geometry.type === "BoxGeometry") {
                // Petal
                child.rotation.x += 0.008;
                child.rotation.z += 0.005;
                child.position.y -= 0.006;
                child.position.x += Math.sin(time * 0.001 + child.position.y) * 0.003;
                if (child.position.y < -0.5) {
                    child.position.y = 2.5;
                    child.position.x = (Math.random() - 0.5) * 4;
                }
            }
        });
    } else if (activeIndex === 3) {
        // Restaurant: float cloche dome slightly
        const clocheG = kitGroups[3].children[2]; // Cloche group
        if (clocheG) {
            clocheG.position.y = 0.15 + Math.sin(time * 0.0015) * 0.03;
        }
    } else if (activeIndex === 4) {
        // Festival: rotate stage spotlights
        const festivalPGroup = kitGroups[4];
        festivalPGroup.children.forEach((child, index) => {
            if (child.geometry && child.geometry.type === "CylinderGeometry" && child.position.y > 2.5) {
                // Spotlight beam
                child.rotation.z = Math.sin(time * 0.0015 + index) * 0.15;
                child.rotation.x = Math.cos(time * 0.0012 + index) * 0.15;
            } else if (child.geometry && child.geometry.type === "ConeGeometry") {
                // Pyramid pulsate emissive intensity
                child.material.emissiveIntensity = 0.4 + Math.sin(time * 0.004 + index) * 0.3;
            }
        });
    }

    // E. Animate background particles
    const positions = particlesGeometry.attributes.position.array;
    const velocities = particlesMesh.userData.velocities;

    for (let i = 0; i < velocities.length; i++) {
        // Move particle up in Y
        positions[i * 3 + 1] += velocities[i].y;
        positions[i * 3] += velocities[i].x;
        positions[i * 3 + 2] += velocities[i].z;

        // Reset if goes off top or bounds
        if (positions[i * 3 + 1] > 4.5) {
            positions[i * 3 + 1] = -1.5;
            positions[i * 3] = (Math.random() - 0.5) * 12;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 12;
        }
    }
    particlesGeometry.attributes.position.needsUpdate = true;

    // F. Render Scene
    renderer.render(scene, camera);
}

// --- 8. Window Resize handler ---

function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}

// --- 9. Bootstrap Application ---

function startApp() {
    try {
        initThree();
        setupEventListeners();
        
        // Set initial state for intro animation
        mainPedestal.position.y = -6;
        mainPedestal.scale.set(0.01, 0.01, 0.01);
        mainPedestal.rotation.y = Math.PI * 2;
        
        kitGroups.forEach(group => group.scale.set(0.001, 0.001, 0.001));

        animate(0);

        // Fade out preloader loader screen
        const preloader = document.getElementById('preloader');
        if (preloader) {
            setTimeout(() => {
                preloader.style.opacity = '0';
                preloader.style.pointerEvents = 'none';
                setTimeout(() => {
                    preloader.classList.add('fade-out');
                }, 800);
            }, 1200); // 1.2 seconds of CSS 3D cube icons preloading
        }
    } catch (error) {
        console.error("Failed to initialize LuxKit:", error);
        // Fallback: hide preloader so user can at least see the HTML content
        const preloader = document.getElementById('preloader');
        if (preloader) {
            preloader.classList.add('fade-out');
        }
    }
}

if (document.readyState === 'complete' || document.readyState === 'interactive') {
    startApp();
} else {
    window.addEventListener('DOMContentLoaded', startApp);
}
