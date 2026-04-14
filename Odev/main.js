import * as THREE from 'three';
// Kamerayı fare ile döndürebilmek için OrbitControls'u içe aktarıyoruz
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// --- Global Değişkenler ---
let scene, camera, renderer, controls;
let curveObject = null; // Çizilen eğriyi (Line) tutacak değişken
let controlPointsGroup = null; // Kontrol noktalarını gösteren küçük küreleri tutacak grup

// --- Ana Fonksiyonlar ---

// 1. Başlatma Fonksiyonu
function init() {
    // Sahne
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf0f0f0); // Açık gri arka plan

    // Kamera
    camera = new THREE.PerspectiveCamera(
        75, // Görüş açısı (FOV)
        window.innerWidth / window.innerHeight, // En-boy oranı
        0.1, // Yakın kırpma düzlemi
        1000 // Uzak kırpma düzlemi
    );
    camera.position.set(0, 5, 15); // Kamerayı biraz geriye ve yukarıya al

    // Renderer
    const container = document.getElementById('scene-container');
    renderer = new THREE.WebGLRenderer({ antialias: true }); // Kenar yumuşatma açık
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    // Kontroller (Fare ile sahneyi döndürme)
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true; // Daha yumuşak bir dönüş hissi için

    // Yardımcı Eksenler (X: Kırmızı, Y: Yeşil, Z: Mavi)
    const axesHelper = new THREE.AxesHelper(10);
    scene.add(axesHelper);

    // Yardımcı Izgara (Grid)
    const gridHelper = new THREE.GridHelper(20, 20);
    scene.add(gridHelper);
    
    // Işık
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 7.5);
    scene.add(directionalLight);


    // --- Arayüz Etkileşimleri ---
    // Butona tıklama olayı
    document.getElementById('updateButton').addEventListener('click', drawCurveFromInputs);

    // Pencere yeniden boyutlandığında
    window.addEventListener('resize', onWindowResize);

    // Başlangıçta varsayılan değerlerle bir eğri çiz
    drawCurveFromInputs();

    // Animasyon döngüsünü başlat
    animate();
}

// 2. Eğriyi Çizen ve Güncelleyen Fonksiyon
function drawCurveFromInputs() {
    
    // --- 1. Eski Eğriyi ve Noktaları Sahneden Kaldır ---
    if (curveObject) {
        scene.remove(curveObject);
        curveObject.geometry.dispose(); // Geometriyi bellekten temizle
        curveObject.material.dispose(); // Materyali bellekten temizle
    }
    if (controlPointsGroup) {
        scene.remove(controlPointsGroup);
        // Gruptaki her bir nesnenin geometrisini ve materyalini temizle
        controlPointsGroup.children.forEach(child => {
            child.geometry.dispose();
            child.material.dispose();
        });
    }

    // --- 2. Arayüzden Koordinatları Al ---
    // parseFloat ile string değerleri sayıya çevir. Hata olursa || 0 ile varsayılan 0 ata.
    const p0 = new THREE.Vector3(
        parseFloat(document.getElementById('p0x').value) || 0,
        parseFloat(document.getElementById('p0y').value) || 0,
        parseFloat(document.getElementById('p0z').value) || 0
    );
    
    const p1 = new THREE.Vector3(
        parseFloat(document.getElementById('p1x').value) || 0,
        parseFloat(document.getElementById('p1y').value) || 0,
        parseFloat(document.getElementById('p1z').value) || 0
    );
    
    const p2 = new THREE.Vector3(
        parseFloat(document.getElementById('p2x').value) || 0,
        parseFloat(document.getElementById('p2y').value) || 0,
        parseFloat(document.getElementById('p2z').value) || 0
    );

    // --- 3. Bezier Eğrisini Oluştur ---
    // 2. derece (Quadratic) Bezier için 3 kontrol noktası (v0, v1, v2) gerekir
    const curve = new THREE.QuadraticBezierCurve3(p0, p1, p2);

    // --- 4. Eğriyi Çizmek için Geometri Oluştur ---
    // Eğri üzerinden 50 adet nokta al (daha pürüzsüz görünmesi için)
    const points = curve.getPoints(50);
    const geometry = new THREE.BufferGeometry().setFromPoints(points);

    // Çizgi materyali (Kırmızı renk)
    const material = new THREE.LineBasicMaterial({ color: 0xff0000, linewidth: 2 });

    // Çizgi nesnesini (eğri) oluştur
    curveObject = new THREE.Line(geometry, material);

    // --- 5. Kontrol Noktalarını Görselleştir (Opsiyonel ama faydalı) ---
    controlPointsGroup = new THREE.Group();
    const pointGeo = new THREE.SphereGeometry(0.1, 16, 16); // Küçük küre
    
    const pointMatP0 = new THREE.MeshBasicMaterial({ color: 0x00ff00 }); // P0 Yeşil
    const pointMatP1 = new THREE.MeshBasicMaterial({ color: 0x0000ff }); // P1 Mavi
    const pointMatP2 = new THREE.MeshBasicMaterial({ color: 0x00ff00 }); // P2 Yeşil
    
    const sphere0 = new THREE.Mesh(pointGeo, pointMatP0);
    sphere0.position.copy(p0);
    
    const sphere1 = new THREE.Mesh(pointGeo, pointMatP1);
    sphere1.position.copy(p1);
    
    const sphere2 = new THREE.Mesh(pointGeo, pointMatP2);
    sphere2.position.copy(p2);
    
    controlPointsGroup.add(sphere0);
    controlPointsGroup.add(sphere1);
    controlPointsGroup.add(sphere2);

    // --- 6. Yeni Nesneleri Sahneye Ekle ---
    scene.add(curveObject);
    scene.add(controlPointsGroup);
}

// 3. Animasyon Döngüsü
function animate() {
    requestAnimationFrame(animate); // Her frame'de bu fonksiyonu tekrar çağır

    controls.update(); // Fare kontrollerini güncelle (damping etkinse gereklidir)
    renderer.render(scene, camera); // Sahneyi ve kamerayı render et
}

// 4. Pencere Boyutlandırma Fonksiyonu
function onWindowResize() {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// --- Uygulamayı Başlat ---
init();