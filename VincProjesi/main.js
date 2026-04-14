import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ==================================================
// 1. ARAYÜZ (UI) OLUŞTURUCU - [YENİ EKLENDİ]
// ==================================================
// Ekranın üzerine HTML yazıları ekleyen fonksiyon
function createUI() {
    const style = "position: absolute; color: white; font-family: Arial, sans-serif; font-weight: bold; text-shadow: 1px 1px 2px black; pointer-events: none; user-select: none;";
    
    const container = document.createElement('div');
    document.body.appendChild(container);

    // Sol Üst - Ana Kontroller
    const controls = document.createElement('div');
    controls.style.cssText = style + "top: 20px; left: 20px; background: rgba(0,0,0,0.5); padding: 15px; border-radius: 8px;";
    controls.innerHTML = `
        <h3 style="margin:0 0 10px 0; color: #ffcc00;">VİNÇ KONTROL PANELİ</h3>
        <div>W / S : İleri - Geri (Raylar)</div>
        <div>A / D : Sol - Sağ (Araba)</div>
        <div style="margin-top: 5px; color: #00ff00;">SPACE : Yükü Yakala / Bırak</div>
    `;
    container.appendChild(controls);

    // Sağ Üst - Kamera 1 Etiketi
    const cam1Label = document.createElement('div');
    cam1Label.style.cssText = style + "top: 20px; right: 20px; background: black; padding: 5px;";
    cam1Label.innerText = "ÜST GÖRÜNÜM (Hizalama)";
    container.appendChild(cam1Label);

    // Sağ Alt - Kamera 2 Etiketi ve Kanca Kontrolü
    const cam2Label = document.createElement('div');
    cam2Label.style.cssText = style + "bottom: 20px; right: 20px; background: black; padding: 5px; text-align: right;";
    cam2Label.innerHTML = `
        YAN GÖRÜNÜM (Yükseklik)<br>
        <span style="color: #ffcc00;">YUKARI / AŞAĞI OK TUŞLARI:</span> Kanca Kontrolü
    `;
    container.appendChild(cam2Label);
}

createUI();

// ==================================================
// 2. SAHNE VE KAMERALAR
// ==================================================

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x88ccff);
scene.fog = new THREE.Fog(0x88ccff, 10, 100);

const mainCamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
mainCamera.position.set(20, 25, 30);
mainCamera.lookAt(0, 0, 0);

// Yardımcı Kameralar
const topCamera = new THREE.OrthographicCamera(-35, 35, 35, -35, 1, 1000);
topCamera.position.set(0, 50, 0); topCamera.lookAt(0, 0, 0); topCamera.rotation.z = -Math.PI / 2;

const sideCamera = new THREE.OrthographicCamera(-35, 35, 35, -35, 1, 1000);
sideCamera.position.set(50, 12, 0); sideCamera.lookAt(0, 12, 0);

const canvas = document.querySelector('#c');
const renderer = new THREE.WebGLRenderer({ antialias: true, canvas });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.setScissorTest(true); 

const controls = new OrbitControls(mainCamera, renderer.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI / 2 - 0.05;

// ==================================================
// 3. MATERYALLER VE IŞIKLAR
// ==================================================

const textureLoader = new THREE.TextureLoader();
const floorTexture = textureLoader.load('https://threejs.org/examples/textures/hardwood2_diffuse.jpg');
floorTexture.wrapS = floorTexture.wrapT = THREE.RepeatWrapping; floorTexture.repeat.set(10, 10);
const crateTexture = textureLoader.load('https://threejs.org/examples/textures/crate.gif');
const metalTexture = textureLoader.load('https://raw.githubusercontent.com/mrdoob/three.js/master/examples/textures/metal/dull_metal.jpg');

const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
scene.add(ambientLight);
const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
dirLight.position.set(20, 50, 20);
// Gölgeyi kapalı istemiştin
dirLight.castShadow = false; 
scene.add(dirLight);

// ==================================================
// 4. ZEMİN VE VİNÇ KURULUMU
// ==================================================

const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), new THREE.MeshStandardMaterial({ map: floorTexture, roughness: 0.8 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

let gantry, trolley, hookGroup, craneCable, craneMagnet;
const magnetBoundingBox = new THREE.Box3();

function createCrane() {
    gantry = new THREE.Group(); scene.add(gantry);
    const metalMat = new THREE.MeshStandardMaterial({ map: metalTexture, color: 0xffcc00, roughness: 0.4, metalness: 0.6 });

    // Gantry
    const legGeo = new THREE.BoxGeometry(2, 12, 2);
    const leg1 = new THREE.Mesh(legGeo, metalMat); leg1.position.set(-10, 6, 0); gantry.add(leg1);
    const leg2 = new THREE.Mesh(legGeo, metalMat); leg2.position.set(10, 6, 0); gantry.add(leg2);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(24, 2, 2), metalMat); beam.position.set(0, 12, 0); gantry.add(beam);

    // Trolley
    trolley = new THREE.Group(); trolley.position.set(0, 12, 0); gantry.add(trolley);
    const trolleyMesh = new THREE.Mesh(new THREE.BoxGeometry(3, 1.5, 3), new THREE.MeshStandardMaterial({ color: 0xcc0000 }));
    trolley.add(trolleyMesh);

    // Hook
    hookGroup = new THREE.Group(); hookGroup.position.set(0, -0.75, 0); trolley.add(hookGroup);
    
    const cableGeo = new THREE.CylinderGeometry(0.05, 0.05, 1); cableGeo.translate(0, -0.5, 0);
    craneCable = new THREE.Mesh(cableGeo, new THREE.MeshStandardMaterial({ color: 0x222222 }));
    craneCable.scale.y = 5; hookGroup.add(craneCable);

    craneMagnet = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1, 1.5), new THREE.MeshStandardMaterial({ color: 0x333333 }));
    craneMagnet.position.y = -5; hookGroup.add(craneMagnet);

    // Sarı Tel Çerçeve (Collider Göstergesi)
    const boxHelper = new THREE.BoxHelper(craneMagnet, 0xffff00);
    scene.add(boxHelper);
    craneMagnet.userData.helper = boxHelper;
}
createCrane();

// ==================================================
// 5. KUTULAR
// ==================================================
const cargoes = [];
function createCargoes() {
    const cargoGeo = new THREE.BoxGeometry(2, 2, 2);
    const cargoMat = new THREE.MeshStandardMaterial({ map: crateTexture });
    for (let x = -1; x <= 1; x++) {
        for (let z = -1; z <= 1; z++) {
            const box = new THREE.Mesh(cargoGeo, cargoMat);
            box.position.set(x * 4, 1, (z * 4) + 5);
            scene.add(box);
            cargoes.push(box);
        }
    }
}
createCargoes();

// ==================================================
// 6. KONTROLLER VE MANTIK
// ==================================================
const keys = {};
let currentLoad = null;

window.addEventListener('keydown', (e) => { keys[e.code] = true; if(e.code === 'Space') toggleGrab(); });
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

function toggleGrab() {
    if (currentLoad) {
        scene.attach(currentLoad);
        // Bıraktığımızda hafif ızgaraya oturtalım (Snap to Grid) - Daha düzgün istifleme için
        currentLoad.position.x = Math.round(currentLoad.position.x * 10) / 10;
        currentLoad.position.z = Math.round(currentLoad.position.z * 10) / 10;
        currentLoad = null;
    } else {
        const magnetPos = new THREE.Vector3(); craneMagnet.getWorldPosition(magnetPos);
        let closest = null, minDst = 999;
        for (let box of cargoes) {
            const dst = magnetPos.distanceTo(box.position); // Basit pozisyon kontrolü
            if (dst < minDst) { minDst = dst; closest = box; }
        }
        if (closest && minDst < 3.5) {
            craneMagnet.attach(closest);
            currentLoad = closest;
        }
    }
}

// ==================================================
// 7. ANİMASYON VE GELİŞMİŞ FİZİK
// ==================================================
function animate() {
    requestAnimationFrame(animate);
    controls.update();

    const speed = 0.3;
    const gravity = 0.2;

    // --- HAREKET ---
    if (keys['KeyW']) { gantry.position.z -= speed; gantry.position.z = THREE.MathUtils.clamp(gantry.position.z, -40, 40); }
    if (keys['KeyS']) { gantry.position.z += speed; gantry.position.z = THREE.MathUtils.clamp(gantry.position.z, -40, 40); }
    if (keys['KeyA']) { trolley.position.x -= speed; trolley.position.x = THREE.MathUtils.clamp(trolley.position.x, -10, 10); }
    if (keys['KeyD']) { trolley.position.x += speed; trolley.position.x = THREE.MathUtils.clamp(trolley.position.x, -10, 10); }

    // --- KANCA HAREKETİ VE İÇ İÇE GİRME KONTROLÜ (PREDICTIVE COLLISION) ---
    
    // Yukarı Çıkarken: Sorun yok, çıkabiliriz.
    if (keys['ArrowUp'] || keys['KeyQ']) {
        if (craneCable.scale.y > 1) {
            craneCable.scale.y -= speed * 0.5;
            craneMagnet.position.y = -craneCable.scale.y;
        }
    }

    // Aşağı İnerken: "Bir sonraki adımda çarpacak mıyım?" kontrolü
    if (keys['ArrowDown'] || keys['KeyE']) {
        // 1. Gelecekteki durumu hesapla
        const nextScale = craneCable.scale.y + (speed * 0.5);
        const nextMagnetY = -nextScale; // Mıknatısın kancaya göre yeri
        
        // Mıknatısın DÜNYA üzerindeki Y pozisyonunu tahmin etmemiz lazım.
        // Mıknatıs bir grubun içinde olduğu için, grubun Y'sini hesaba katmalıyız.
        // Vinç yüksekliği yaklaşık 12 (Beam) - 0.75 (HookGroup) = 11.25
        // Kısaca: Mıknatısın altı neresi olacak?
        
        // Daha sağlam yöntem: Mıknatısın Box3'ünü kopyala ve aşağı ötele
        const testBox = new THREE.Box3().setFromObject(craneMagnet);
        // Ne kadar aşağı ineceğiz? (speed * 0.5) kadar.
        testBox.translate(new THREE.Vector3(0, -(speed * 0.5), 0));

        // Eğer yük taşıyorsak, yükün kutusunu da hesaba katmalıyız
        if (currentLoad) {
            const loadBox = new THREE.Box3().setFromObject(currentLoad);
            loadBox.translate(new THREE.Vector3(0, -(speed * 0.5), 0));
            testBox.union(loadBox); // Mıknatıs + Yük = Dev Çarpışma Kutusu
        }

        let willCollide = false;

        // 2. Bu "Gelecekteki Kutu" (testBox) diğer kutulara değiyor mu?
        for (let box of cargoes) {
            if (box === currentLoad) continue; // Kendimize çarpmayız
            const otherBoxBB = new THREE.Box3().setFromObject(box);
            
            // Hafif bir tolerans payı (0.1) bırakalım ki tam sıfıra sıfır yapışmasın
            otherBoxBB.expandByScalar(-0.1); 

            if (testBox.intersectsBox(otherBoxBB)) {
                willCollide = true;
                break;
            }
        }

        // 3. Zemin kontrolü
        if (testBox.min.y < 0) willCollide = true;

        // 4. Eğer çarpışma yoksa ve kablo boyu sınırda değilse HAREKET ET
        if (!willCollide && craneCable.scale.y < 10) {
            craneCable.scale.y = nextScale;
            craneMagnet.position.y = nextMagnetY;
        }
    }

    if(craneMagnet.userData.helper) craneMagnet.userData.helper.update();

    // --- YER ÇEKİMİ VE İSTİFLEME ---
    for (let box of cargoes) {
        if (box !== currentLoad) {
            // Gelecek tahmini (Gravity)
            const testBox = new THREE.Box3().setFromObject(box);
            testBox.translate(new THREE.Vector3(0, -gravity, 0));

            let landed = false;
            
            // Diğer kutulara çarpıyor mu?
            for (let other of cargoes) {
                if (box === other) continue;
                const otherBB = new THREE.Box3().setFromObject(other);
                
                // Sadece altımızda bir şey varsa duralım
                if (testBox.intersectsBox(otherBB)) {
                    // Eğer kutunun üstüne geldiysek
                    if (box.position.y > other.position.y) {
                        // Tam üstüne yapıştır
                        box.position.y = other.position.y + 2; 
                        landed = true;
                    }
                }
            }

            // Zemin kontrolü
            if (testBox.min.y < 0) {
                box.position.y = 1;
                landed = true;
            }

            if (!landed) {
                box.position.y -= gravity;
            }
        }
    }

    // --- EKRAN ÇİZDİRME (Viewports) ---
    const w = window.innerWidth, h = window.innerHeight;
    
    renderer.setViewport(0, 0, w, h);
    renderer.setScissor(0, 0, w, h);
    renderer.setClearColor(0x88ccff);
    renderer.render(scene, mainCamera);

    const mapSize = w / 5, gap = 10;
    renderer.setClearColor(0x333333);

    renderer.setViewport(w - mapSize - gap, h - mapSize - gap, mapSize, mapSize);
    renderer.setScissor(w - mapSize - gap, h - mapSize - gap, mapSize, mapSize);
    renderer.render(scene, topCamera);

    renderer.setViewport(w - mapSize - gap, h - (mapSize * 2) - (gap * 2), mapSize, mapSize);
    renderer.setScissor(w - mapSize - gap, h - (mapSize * 2) - (gap * 2), mapSize, mapSize);
    renderer.render(scene, sideCamera);
}

window.addEventListener('resize', () => {
    const aspect = window.innerWidth / window.innerHeight;
    mainCamera.aspect = aspect;
    mainCamera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();