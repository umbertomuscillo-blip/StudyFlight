import { initializeApp } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-app.js";
import { getDatabase, ref, set, update, onValue, push, remove, onDisconnect } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-database.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-auth.js";

const firebaseConfig = {
    apiKey: "AIzaSyCBvC0z1kqxl965jWZ5uVKTj6QB7ZjNd7w",
    authDomain: "studyflight-23.firebaseapp.com",
    databaseURL: "https://studyflight-23-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "studyflight-23",
    storageBucket: "studyflight-23.firebasestorage.app",
    messagingSenderId: "54773615530",
    appId: "1:54773615530:web:432a503d8b12c87b6979d3",
    measurementId: "G-FP8MB6C93S"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);
const auth = getAuth(app);
let currentUser = null;

// --- DOM Elements ---
const authOverlay = document.getElementById('auth-overlay');
const authForm = document.getElementById('auth-form');
const loginBtn = document.getElementById('login-btn');
const registerBtn = document.getElementById('register-btn');
const authError = document.getElementById('auth-error');
const authEmail = document.getElementById('auth-email');
const authPassword = document.getElementById('auth-password');
const authName = document.getElementById('auth-name');
const guestBtn = document.getElementById('guest-btn');

const openProfileBtn = document.getElementById('open-profile-btn');
const closeProfileBtn = document.getElementById('close-profile-btn');
const profileOverlay = document.getElementById('profile-overlay');
const profileName = document.getElementById('profile-name');
const profileRank = document.getElementById('profile-rank');
const profileHours = document.getElementById('profile-hours');
const profileNextLevel = document.getElementById('profile-next-level');
const profileXpBar = document.getElementById('profile-xp-bar');
const profileMedals = document.getElementById('profile-medals');

const toggleChatBtn = document.getElementById('toggle-chat-btn');
const closeChatBtn = document.getElementById('close-chat-btn');
const chatPanel = document.querySelector('.chat-panel');
const chatTabs = document.querySelectorAll('.chat-tab');
const privateChannelSetup = document.getElementById('private-channel-setup');
const privateChannelInput = document.getElementById('private-channel-input');
const joinPrivateBtn = document.getElementById('join-private-btn');
const friendsSetup = document.getElementById('friends-setup');
const friendNameInput = document.getElementById('friend-name-input');
const addFriendBtn = document.getElementById('add-friend-btn');
const friendsListDiv = document.getElementById('friends-list');

const checkinOverlay = document.getElementById('checkin-overlay');
const setupFormPanel = document.getElementById('setup-form-panel');
const flightUi = document.getElementById('flight-ui');
const hudOverlay = document.getElementById('hud-overlay');

const passengerNameInput = document.getElementById('passenger-name');
const passengerSubjectInput = document.getElementById('passenger-subject');
const durationSelect = document.getElementById('duration-select');
const routeSelect = document.getElementById('route-select');
const seatGrid = document.getElementById('seat-grid');
const seatMapContainer = document.querySelector('.seat-map-container');
const selectedSeatText = document.getElementById('selected-seat-text');
const generateTicketBtn = document.getElementById('generate-ticket-btn');
const pomodoroSelect = document.getElementById('pomodoro-select');

const refuelOverlay = document.getElementById('refuel-overlay');
const refuelTimerUI = document.getElementById('refuel-timer');
const skipRefuelBtn = document.getElementById('skip-refuel-btn');

const boardingPassContainer = document.getElementById('boarding-pass-container');
const boardingPass = document.getElementById('boarding-pass');
const boardBtn = document.getElementById('board-btn');

const timeDisplay = document.getElementById('time-display');
const progressFill = document.getElementById('progress-fill');
const toggleSoundBtn = document.getElementById('toggle-sound-btn');
const cabinAudio = document.getElementById('cabin-audio');
const pauseBtn = document.getElementById('pause-btn');
const resetBtn = document.getElementById('reset-btn');

const toggleSpotifyBtn = document.getElementById('toggle-spotify-btn');
const closeSpotifyBtn = document.getElementById('close-spotify-btn');
const spotifyPanel = document.getElementById('spotify-panel');
const spotifyIframe = document.getElementById('spotify-iframe');

const toggleAtcBtn = document.getElementById('toggle-atc-btn');

// --- Databases ---
const planes = {
    'Boeing 737': {
        name: 'Boeing 737', cruiseSpeed: 850, type: 'jet',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30" width="40px" height="40px">
                <path d="M15,0 C17,0 18,2 18,6 L18,10 L28,18 L28,20 L18,18 L18,24 L22,28 L22,30 L15,28 L8,30 L8,28 L12,24 L12,18 L2,20 L2,18 L12,10 L12,6 C12,2 13,0 15,0 Z" fill="#1d4ed8"/>
                <path d="M22,28 L22,30 L15,28 L8,30 L8,28 L12,24 L18,24 Z" fill="#facc15"/>
              </svg>`
    },
    'Airbus A350': {
        name: 'Airbus A350', cruiseSpeed: 910, type: 'jet',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30" width="45px" height="45px">
                <path d="M15,0 C17.5,0 19,2 19,6 L19,10 L29,19 L29,21 L19,18 L19,25 L23,29 L23,31 L15,29 L7,31 L7,29 L11,25 L11,18 L1,21 L1,19 L11,10 L11,6 C11,2 12.5,0 15,0 Z" fill="#f8fafc"/>
                <path d="M23,29 L23,31 L15,29 L7,31 L7,29 L11,25 L19,25 Z" fill="#dc2626"/>
                <path d="M19,10 L29,19 L29,21 L19,18 Z M11,10 L1,19 L1,21 L11,18 Z" fill="#f8fafc" stroke="#fbbf24" stroke-width="1"/>
              </svg>`
    },
    'Concorde': {
        name: 'Concorde', cruiseSpeed: 2158, type: 'concorde',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30" width="50px" height="50px">
                <path d="M15,0 L16.5,8 L24,24 L24,28 L15,26 L6,28 L6,24 L13.5,8 Z" fill="#f8fafc"/>
                <path d="M24,24 L24,28 L15,26 L6,28 L6,24 L13.5,22 L16.5,22 Z" fill="#1e3a8a"/>
                <rect x="14.5" y="10" width="1" height="12" fill="#ef4444"/>
              </svg>`
    },
    'F35 Fighter': {
        name: 'F35 Fighter', cruiseSpeed: 1930, type: 'f35',
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30" width="35px" height="35px">
                <path d="M15,0 L18,8 L28,16 L28,19 L18,18 L18,23 L23,27 L23,30 L15,27 L7,30 L7,27 L12,23 L12,18 L2,19 L2,16 L12,8 Z" fill="#475569"/>
                <circle cx="15" cy="14" r="2" fill="#ffffff"/>
                <circle cx="15" cy="14" r="1" fill="#ef4444"/>
              </svg>`
    }
};

const airports = {
    'ROM': { name: 'Roma Fiumicino', coords: [41.8003, 12.2388] },
    'MIL': { name: 'Milano Malpensa', coords: [45.6301, 8.7231] },
    'LHR': { name: 'London Heathrow', coords: [51.4700, -0.4543] },
    'CDG': { name: 'Paris CDG', coords: [49.0097, 2.5479] },
    'FRA': { name: 'Frankfurt', coords: [50.0379, 8.5622] },
    'MAD': { name: 'Madrid Barajas', coords: [40.4983, -3.5676] },
    'JFK': { name: 'New York JFK', coords: [40.6413, -73.7781] },
    'LAX': { name: 'Los Angeles LAX', coords: [33.9416, -118.4085] },
    'MIA': { name: 'Miami MIA', coords: [25.7959, -80.2870] },
    'ORD': { name: 'Chicago O\'Hare', coords: [41.9742, -87.9073] },
    'DXB': { name: 'Dubai', coords: [25.2532, 55.3657] },
    'HND': { name: 'Tokyo Haneda', coords: [35.5494, 139.7798] },
    'SYD': { name: 'Sydney', coords: [-33.9399, 151.1753] },
    'PEK': { name: 'Beijing Capital', coords: [40.0799, 116.6031] },
    'SIN': { name: 'Singapore Changi', coords: [1.3644, 103.9915] },
    'GRU': { name: 'Sao Paulo', coords: [-23.4356, -46.4731] },
    'JNB': { name: 'Johannesburg', coords: [-26.1367, 28.2411] },
    'YYZ': { name: 'Toronto Pearson', coords: [43.6777, -79.6248] }
};

const routesDatabase = {
    '25': [
        { id: 'rom-mil', from: 'ROM', to: 'MIL', plane: 'Boeing 737' },
        { id: 'lhr-cdg', from: 'LHR', to: 'CDG', plane: 'Boeing 737' },
        { id: 'fra-cdg', from: 'FRA', to: 'CDG', plane: 'Boeing 737' },
        { id: 'dxb-sin', from: 'DXB', to: 'SIN', plane: 'F35 Fighter' }
    ],
    '50': [
        { id: 'rom-mad', from: 'ROM', to: 'MAD', plane: 'Boeing 737' },
        { id: 'lhr-fra', from: 'LHR', to: 'FRA', plane: 'Airbus A350' },
        { id: 'jfk-ord', from: 'JFK', to: 'ORD', plane: 'Boeing 737' },
        { id: 'hnd-pek', from: 'HND', to: 'PEK', plane: 'Boeing 737' }
    ],
    '90': [
        { id: 'lhr-rom', from: 'LHR', to: 'ROM', plane: 'Airbus A350' },
        { id: 'lax-ord', from: 'LAX', to: 'ORD', plane: 'Boeing 737' },
        { id: 'jfk-mia', from: 'JFK', to: 'MIA', plane: 'Boeing 737' },
        { id: 'gru-mia', from: 'GRU', to: 'MIA', plane: 'Airbus A350' }
    ],
    '120': [
        { id: 'jfk-lax', from: 'JFK', to: 'LAX', plane: 'Concorde' },
        { id: 'lhr-jfk', from: 'LHR', to: 'JFK', plane: 'F35 Fighter' },
        { id: 'mad-mia', from: 'MAD', to: 'MIA', plane: 'Concorde' },
        { id: 'syd-sin', from: 'SYD', to: 'SIN', plane: 'Airbus A350' },
        { id: 'lhr-dxb', from: 'LHR', to: 'DXB', plane: 'Airbus A350' },
        { id: 'jnb-lhr', from: 'JNB', to: 'LHR', plane: 'Airbus A350' }
    ]
};

// --- State ---
let currentRoute = null;
let currentDuration = 60 * 60;
let timeLeft = currentDuration;
let timerInterval = null;
let isFlying = false;
let curvePoints = [];
let selectedSeat = null;
let totalDistance = 0;
let airportMarkers = [];

// Pomodoro variables
let pomodoroEnabled = false;
let studyDuration = 0;
let breakDuration = 0;
let currentPomodoroTime = 0;
let isRefueling = false;

// --- Multiplayer State ---
let fleet = [];
let fleetMarkers = [];

let myFlightRef = null;
let myFlightId = null;
let otherPlanesMarkers = {}; 

const chatMessagesDiv = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');

// --- Helper Logic for Profile ---
const ALL_MEDALS = {
    'first_flight': { name: 'Primo Volo', icon: '🛫', color: '#3b82f6' },
    'nerd': { name: 'Secchione', icon: '🤓', color: '#8b5cf6' },
    'night_owl': { name: 'Nottambulo', icon: '🦉', color: '#1e1b4b' }
};

let myTotalHours = 0;
let myMedals = [];

function calculateRank(hours) {
    if (hours < 1) return "Cadetto";
    if (hours < 3) return "Allievo Pilota";
    if (hours < 8) return "Primo Ufficiale";
    if (hours < 20) return "Capitano";
    if (hours < 50) return "Comandante";
    if (hours < 100) return "Comandante Supremo";
    return "Leggenda dell'Aria";
}

function updateProfileUI(hours, medals) {
    profileHours.textContent = hours.toFixed(1) + "h";
    profileRank.textContent = calculateRank(hours);
    const nextLvlThreshold = hours < 1 ? 1 : (hours < 3 ? 3 : (hours < 8 ? 8 : (hours < 20 ? 20 : (hours < 50 ? 50 : (hours < 100 ? 100 : hours)))));
    const prevLvlThreshold = hours < 1 ? 0 : (hours < 3 ? 1 : (hours < 8 ? 3 : (hours < 20 ? 8 : (hours < 50 ? 20 : (hours < 100 ? 50 : 100)))));
    
    let percent = 100;
    if (hours < 100) {
        percent = Math.floor(((hours - prevLvlThreshold) / (nextLvlThreshold - prevLvlThreshold)) * 100);
    }
    percent = Math.min(100, Math.max(0, percent));
    
    profileXpBar.style.width = percent + "%";
    profileNextLevel.textContent = hours >= 100 ? "Livello Massimo" : `Progresso Livello: ${percent}%`;
    
    if (medals && medals.length > 0) {
        profileMedals.innerHTML = '';
        medals.forEach(m => {
            if(ALL_MEDALS[m]) {
                const badge = document.createElement('div');
                badge.style.cssText = `background: ${ALL_MEDALS[m].color}; color: white; padding: 4px 8px; border-radius: 99px; font-size: 0.75rem; font-weight: bold; display: flex; align-items: center; gap: 5px; box-shadow: 0 2px 5px rgba(0,0,0,0.2);`;
                badge.innerHTML = `<span>${ALL_MEDALS[m].icon}</span> ${ALL_MEDALS[m].name}`;
                profileMedals.appendChild(badge);
            }
        });
    } else {
        profileMedals.innerHTML = '<span style="font-size: 0.8rem; color: #94a3b8;">Nessun obiettivo sbloccato.</span>';
    }
}

openProfileBtn.addEventListener('click', () => profileOverlay.classList.remove('hidden'));
closeProfileBtn.addEventListener('click', () => profileOverlay.classList.add('hidden'));

// --- Firebase Chat & Auth Logic ---

onAuthStateChanged(auth, (user) => {
    if (user) {
        currentUser = user;
        authOverlay.classList.add('hidden');
        openProfileBtn.classList.remove('hidden');
        passengerNameInput.value = user.displayName || user.email.split('@')[0];
        passengerNameInput.disabled = true; 
        chatInput.placeholder = "Scrivi un messaggio...";
        chatInput.disabled = false;
        profileName.textContent = passengerNameInput.value;
        checkFormValidity();
        
        onValue(ref(db, 'users/' + user.uid), (snapshot) => {
            const data = snapshot.val();
            if (data && data.totalHours !== undefined) {
                myTotalHours = data.totalHours;
                myMedals = data.medals || [];
                updateProfileUI(myTotalHours, myMedals);
            } else {
                set(ref(db, 'users/' + user.uid), { totalHours: 0, rank: "Cadetto", medals: [] });
                updateProfileUI(0, []);
            }
        });
    } else {
        currentUser = null;
        openProfileBtn.classList.add('hidden');
    }
});

guestBtn.addEventListener('click', () => {
    authOverlay.classList.add('hidden');
    passengerNameInput.disabled = false;
    passengerNameInput.value = '';
    chatInput.placeholder = "Devi fare il login per chattare";
    chatInput.disabled = true;
});

loginBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if(!authEmail.value || !authPassword.value) { authError.textContent = "Inserisci Email e Password."; return; }
    signInWithEmailAndPassword(auth, authEmail.value, authPassword.value)
        .catch((error) => { authError.textContent = "Errore: Credenziali errate o utente inesistente."; });
});

registerBtn.addEventListener('click', (e) => {
    e.preventDefault();
    if(!authEmail.value || !authPassword.value) { authError.textContent = "Inserisci Email e Password."; return; }
    if(!authName.value) { authError.textContent = "Inserisci un Nome Utente per registrarti."; return; }
    
    createUserWithEmailAndPassword(auth, authEmail.value, authPassword.value)
        .then((userCredential) => {
            return updateProfile(userCredential.user, { displayName: authName.value });
        })
        .catch((error) => { authError.textContent = "Errore: " + error.message; });
});

closeChatBtn.addEventListener('click', () => {
    chatPanel.classList.remove('active');
    toggleChatBtn.textContent = "💬 Apri Chat";
});

toggleChatBtn.addEventListener('click', () => {
    chatPanel.classList.toggle('active');
    if (chatPanel.classList.contains('active')) {
        toggleChatBtn.textContent = "Chiudi Radio";
    } else {
        toggleChatBtn.textContent = "💬 Apri Chat";
    }
});

let currentChatChannel = 'chat_global';
let chatUnsubscribe = null;

function listenToChatChannel(channelPath) {
    if (chatUnsubscribe) chatUnsubscribe();
    chatMessagesDiv.innerHTML = '';
    const cRef = ref(db, channelPath);
    chatUnsubscribe = onValue(cRef, (snapshot) => {
        chatMessagesDiv.innerHTML = '';
        const data = snapshot.val();
        if (data) {
            Object.values(data).forEach(msg => {
                const div = document.createElement('div');
                div.className = 'chat-msg';
                div.innerHTML = `<span class="subj">${msg.subject}</span><strong>${msg.name}:</strong> ${msg.text}`;
                chatMessagesDiv.appendChild(div);
            });
            chatMessagesDiv.scrollTop = chatMessagesDiv.scrollHeight;
        }
    });
}

// Initial Listen
listenToChatChannel(currentChatChannel);

chatTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        chatTabs.forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        
        privateChannelSetup.classList.add('hidden');
        friendsSetup.classList.add('hidden');
        
        const channelType = tab.dataset.channel;
        if (channelType === 'global') {
            currentChatChannel = 'chat_global';
            listenToChatChannel(currentChatChannel);
        } else if (channelType === 'fleet') {
            if (!isFlying) {
                alert("Devi essere in volo per usare la radio della compagnia!");
                tab.classList.remove('active');
                document.querySelector('.chat-tab[data-channel="global"]').classList.add('active');
                return;
            }
            const safePlaneName = currentRoute.plane.replace(/\s+/g, '_');
            currentChatChannel = 'chat_fleet_' + safePlaneName;
            listenToChatChannel(currentChatChannel);
        } else if (channelType === 'private') {
            privateChannelSetup.classList.remove('hidden');
        } else if (channelType === 'friends') {
            friendsSetup.classList.remove('hidden');
            renderFriendsList();
        }
    });
});

joinPrivateBtn.addEventListener('click', () => {
    const code = privateChannelInput.value.trim();
    if (code) {
        currentChatChannel = 'chat_private_' + code;
        listenToChatChannel(currentChatChannel);
    }
});

let savedFriends = JSON.parse(localStorage.getItem('studyflight_friends')) || [];
function renderFriendsList() {
    friendsListDiv.innerHTML = '';
    savedFriends.forEach(f => {
        const btn = document.createElement('button');
        btn.className = 'action-btn secondary';
        btn.style.padding = '5px 10px';
        btn.style.fontSize = '0.8rem';
        btn.textContent = "📡 " + f;
        btn.onclick = () => {
            const myName = currentUser ? (currentUser.displayName || currentUser.email.split('@')[0]) : passengerNameInput.value;
            const sortedNames = [myName, f].sort().join('_');
            currentChatChannel = 'chat_direct_' + sortedNames;
            listenToChatChannel(currentChatChannel);
            chatInput.placeholder = "Messaggio a " + f + "...";
        };
        friendsListDiv.appendChild(btn);
    });
}

addFriendBtn.addEventListener('click', () => {
    const fn = friendNameInput.value.trim();
    if (fn && !savedFriends.includes(fn)) {
        savedFriends.push(fn);
        localStorage.setItem('studyflight_friends', JSON.stringify(savedFriends));
        friendNameInput.value = '';
        renderFriendsList();
    }
});

chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if(chatInput.value.trim() !== '' && isFlying) {
        push(ref(db, currentChatChannel), {
            name: passengerNameInput.value,
            subject: passengerSubjectInput.value,
            text: chatInput.value,
            timestamp: Date.now()
        });
        chatInput.value = '';
    } else if (!isFlying) {
        alert("Devi essere in volo per usare la radio!");
    }
});

// --- Firebase Multiplayer Logic ---
const flightsRef = ref(db, 'flights');

// --- Map Initialization (Leaflet & Globe.gl) ---
const map3dDiv = document.getElementById('map');
const map2dDiv = document.getElementById('map-2d');
const cameraBtn = document.getElementById('camera-btn');
let cameraMode = '3D_FOCUS'; // 3D_FOCUS, 3D_FREE, 2D_FOCUS, 2D_FREE

// Inizializza Leaflet 2D
const map2d = L.map('map-2d', { zoomControl: false, attributionControl: false }).setView([40, 10], 3);
L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', { maxZoom: 19 }).addTo(map2d);
let myPlaneMarker2D = null;
let flightPath2D = null;

let airportElements = [];
let planeElements = [];
let otherPlanesMarkers2D = {};

// (onValue listener moved below to prevent ReferenceError)
cameraBtn.addEventListener('click', () => {
    if (cameraMode === '3D_FOCUS') cameraMode = '3D_FREE';
    else if (cameraMode === '3D_FREE') cameraMode = '2D_FOCUS';
    else if (cameraMode === '2D_FOCUS') cameraMode = '2D_FREE';
    else cameraMode = '3D_FOCUS';
    
    const labels = {
        '3D_FOCUS': '👁️ Vista: 3D Focus',
        '3D_FREE': '👁️ Vista: 3D Libera',
        '2D_FOCUS': '👁️ Vista: 2D Focus',
        '2D_FREE': '👁️ Vista: 2D Libera'
    };
    cameraBtn.textContent = labels[cameraMode];
    
    if (cameraMode.startsWith('2D')) {
        map3dDiv.classList.add('hidden');
        map2dDiv.classList.remove('hidden');
        map2d.invalidateSize();
        globe.controls().autoRotate = false;
    } else {
        map3dDiv.classList.remove('hidden');
        map2dDiv.classList.add('hidden');
        if (cameraMode === '3D_FREE' && !isFlying) globe.controls().autoRotate = true;
    }
});

const globe = Globe()(map3dDiv)
  .globeImageUrl('./assets/earth-blue-marble.jpg')
  .bumpImageUrl('./assets/earth-topology.png')
  .backgroundImageUrl('./assets/night-sky.png')
  .showAtmosphere(true)
  .atmosphereColor('lightskyblue')
  .pointOfView({ lat: 40, lng: 10, altitude: 2 });

globe.controls().autoRotate = true;
globe.controls().autoRotateSpeed = 0.5;

// --- DYNAMIC SUNLIGHT (DAY/NIGHT CYCLE) ---
let sunLight, ambientLight;

function setupSolarSystem() {
    // 1. Invece di distruggere le luci, abbassiamo delicatamente quelle predefinite di Globe.gl
    globe.scene().children.forEach(child => {
        if (child.type === 'AmbientLight') {
            child.intensity = 0.3; // Permette di vedere la parte "notte"
            child.color.setHex(0x475569); // Tinta blu scura notturna
        }
    });

    globe.camera().children.forEach(child => {
        if (child.type === 'DirectionalLight') {
            child.intensity = 0.1; // Rimuove il bagliore frontale "sempre giorno"
        }
    });

    // 2. Creiamo il nostro Sole matematico
    if (!sunLight) {
        sunLight = new THREE.DirectionalLight(0xfff5e6, 2.5); // Luce solare calda
        globe.scene().add(sunLight);
    }

    const t = new Date();
    const decimalHours = t.getUTCHours() + t.getUTCMinutes() / 60 + t.getUTCSeconds() / 3600;
    
    // Calcolo Longitudine e Latitudine (Declinazione Solare)
    const lng = (12 - decimalHours) * 15;
    const start = new Date(t.getUTCFullYear(), 0, 0);
    const dayOfYear = Math.floor((t - start) / (1000 * 60 * 60 * 24));
    const lat = -23.44 * Math.cos((360 / 365) * (dayOfYear + 10) * (Math.PI / 180));
    
    // Coordinate 3D
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lng + 180) * (Math.PI / 180);
    const r = 300; 
    
    sunLight.position.set(
        -(r * Math.sin(phi) * Math.cos(theta)),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta)
    );
}

// Eseguiamo il setup del Sole ogni 10 secondi
setTimeout(() => {
    setupSolarSystem();
    setInterval(setupSolarSystem, 10000);
}, 1000);

// --- Audio & ATC Logic ---
let atcAudioCtx;
let atcInterval;
let isAtcOn = false;

function playAtcNoise() {
    if (!atcAudioCtx) atcAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const bufferSize = atcAudioCtx.sampleRate * (0.5 + Math.random());
    const buffer = atcAudioCtx.createBuffer(1, bufferSize, atcAudioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    
    const bandpass = atcAudioCtx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.value = 1000;
    bandpass.Q.value = 0.5;
    
    const noiseSource = atcAudioCtx.createBufferSource();
    noiseSource.buffer = buffer;
    
    const gainNode = atcAudioCtx.createGain();
    gainNode.gain.value = 0.02;
    
    noiseSource.connect(bandpass);
    bandpass.connect(gainNode);
    gainNode.connect(atcAudioCtx.destination);
    noiseSource.start();
}

toggleAtcBtn.addEventListener('click', () => {
    isAtcOn = !isAtcOn;
    if (isAtcOn) {
        toggleAtcBtn.textContent = "📻 ATC: ON";
        toggleAtcBtn.classList.add('primary');
        if (!atcAudioCtx) atcAudioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (atcAudioCtx.state === 'suspended') atcAudioCtx.resume();
        playAtcNoise();
        atcInterval = setInterval(() => {
            if (Math.random() > 0.4) playAtcNoise();
        }, 8000);
    } else {
        toggleAtcBtn.textContent = "📻 ATC: OFF";
        toggleAtcBtn.classList.remove('primary');
        clearInterval(atcInterval);
    }
});

// --- Spotify Logic ---
toggleSpotifyBtn.addEventListener('click', () => spotifyPanel.classList.toggle('hidden'));
closeSpotifyBtn.addEventListener('click', () => spotifyPanel.classList.add('hidden'));

function populateMapMarkers() {
    airportElements = Object.entries(airports).map(([code, data]) => ({
        type: 'airport',
        lat: data.coords[0],
        lng: data.coords[1],
        code: code,
        name: data.name
    }));
    updateGlobeElements();
    
    // Popola 2D
    for (const code in airports) {
        const apt = airports[code];
        const icon = L.divIcon({ className: 'airport-marker', html: code, iconSize: [30, 20], iconAnchor: [15, 10] });
        L.marker(apt.coords, { icon }).addTo(map2d).bindTooltip(`<b>${apt.name}</b>`, { direction: 'top', offset: [0,-10] });
    }
}

let myLocalPlane = null;

function updateGlobeElements() {
    let elements = [...airportElements, ...planeElements];
    if (myLocalPlane) elements.push(myLocalPlane);
    
    globe.htmlElementsData(elements)
        .htmlElement(d => {
            if (d.type === 'airport') {
                const el = document.createElement('div');
                el.innerHTML = d.code;
                el.className = 'airport-marker';
                el.title = d.name;
                return el;
            } else if (d.type === 'plane') {
                const el = document.createElement('div');
                el.innerHTML = d.svg; 
                el.className = 'plane-icon bot-plane';
                el.style.width = '30px';
                el.style.height = '30px';
                el.style.transform = `translate(-50%, -50%) rotate(${d.bearing}deg)`;
                
                const rankLabel = d.flightData.rank || "Sconosciuto";
                
                // Tooltip
                const tooltipHtml = `
                    <div class="bot-tooltip" style="position:absolute; top:-60px; left:50%; transform:translateX(-50%); background:rgba(15,23,42,0.9); padding:10px; border-radius:10px; border:1px solid ${d.id === 'me' ? '#34d399' : '#818cf8'}; white-space:nowrap; pointer-events:none; display:none; flex-direction:column; gap:4px; z-index:1000;">
                        <div class="bot-name" style="color:#c7d2fe; font-weight:800;">${d.flightData.name}</div>
                        <div style="color:#fbbf24; font-size:0.75rem; text-transform:uppercase; font-weight:bold;">🎖️ ${rankLabel}</div>
                        <div class="bot-subject" style="color:#10b981; font-size:0.8rem;">📚 ${d.flightData.subject}</div>
                        <div class="bot-route" style="color:#94a3b8; font-size:0.75rem;">✈️ ${d.flightData.from} ➔ ${d.flightData.to}</div>
                    </div>
                `;
                el.innerHTML += tooltipHtml;
                
                el.onmouseenter = () => el.querySelector('.bot-tooltip').style.display = 'flex';
                el.onmouseleave = () => el.querySelector('.bot-tooltip').style.display = 'none';
                
                return el;
            }
        });
}

populateMapMarkers();

onValue(flightsRef, (snapshot) => {
    const data = snapshot.val() || {};
    planeElements = [];
    
    // Rimuovi aerei 2D non più presenti
    Object.keys(otherPlanesMarkers2D).forEach(id => {
        if (!data[id]) {
            map2d.removeLayer(otherPlanesMarkers2D[id]);
            delete otherPlanesMarkers2D[id];
        }
    });
    
    Object.keys(data).forEach(id => {
        if (id === myFlightId) return; 
        
        const f = data[id];
        const planeData = planes[f.plane] || planes['Boeing 737'];
        
        const fromCoord = airports[f.from].coords;
        const toCoord = airports[f.to].coords;
        const curve = getCurvePoints(fromCoord, toCoord, 300);
        
        const targetIndex = Math.min(Math.floor(f.progress * curve.length), curve.length - 1);
        const currentPos = curve[targetIndex];
        
        let bearing = 0;
        if (targetIndex < curve.length - 1) {
            const nextPos = curve[targetIndex + 1];
            bearing = calculateBearing(currentPos[0], currentPos[1], nextPos[0], nextPos[1]);
        }

        // Push 3D plane
        planeElements.push({
            type: 'plane',
            id: id,
            lat: currentPos[0],
            lng: currentPos[1],
            bearing: bearing,
            svg: planeData.svg,
            flightData: f
        });
        
        // Update 2D plane
        if (!otherPlanesMarkers2D[id]) {
            const icon = L.divIcon({ 
                html: planeData.svg, 
                className: 'plane-icon bot-plane', 
                iconSize: [30, 30], 
                iconAnchor: [15, 15] 
            });
            const marker = L.marker(currentPos, { icon: icon, zIndexOffset: 500 }).addTo(map2d);
            
            const rankLabel = f.rank || "Sconosciuto";
            const tooltipHtml = `
                <div class="bot-tooltip">
                    <div class="bot-name">${f.name}</div>
                    <div style="color:#fbbf24; font-size:0.75rem; text-transform:uppercase; font-weight:bold; margin:2px 0;">🎖️ ${rankLabel}</div>
                    <div class="bot-subject">📚 ${f.subject}</div>
                    <div class="bot-route">✈️ ${f.from} ➔ ${f.to}</div>
                </div>
            `;
            marker.bindTooltip(tooltipHtml, { direction: 'top', className: 'premium-tooltip', offset: [0, -10] });
            otherPlanesMarkers2D[id] = marker;
        } else {
            const marker = otherPlanesMarkers2D[id];
            marker.setLatLng(currentPos);
            const planeElement = marker.getElement().querySelector('svg');
            if (planeElement) planeElement.style.transform = `rotate(${bearing}deg)`;
        }
    });
    
    updateGlobeElements();
});

// --- Helper Math Functions ---
function getCurvePoints(start, end, numPoints = 400) {
    const points = [];
    const midLat = (start[0] + end[0]) / 2;
    const midLng = (start[1] + end[1]) / 2;
    const dLat = end[0] - start[0];
    let dLng = end[1] - start[1];
    if (Math.abs(dLng) > 180) { if (dLng > 0) dLng -= 360; else dLng += 360; }
    
    const R = 6371;
    const dLatRad = dLat * Math.PI/180;
    const dLngRad = dLng * Math.PI/180;
    const a = Math.sin(dLatRad/2) * Math.sin(dLatRad/2) + Math.cos(start[0] * Math.PI/180) * Math.cos(end[0] * Math.PI/180) * Math.sin(dLngRad/2) * Math.sin(dLngRad/2);
    totalDistance = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    const dist = Math.sqrt(dLat*dLat + dLng*dLng);
    const ctrlLat = midLat + dist * 0.2; 
    const ctrlLng = midLng - (dLat * 0.2);

    for (let i = 0; i <= numPoints; i++) {
        const t = i / numPoints;
        const lat = (1 - t) * (1 - t) * start[0] + 2 * (1 - t) * t * ctrlLat + t * t * end[0];
        let lng = (1 - t) * (1 - t) * start[1] + 2 * (1 - t) * t * ctrlLng + t * t * end[1];
        points.push([lat, lng]);
    }
    return points;
}

function calculateBearing(startLat, startLng, destLat, destLng) {
    startLat = startLat * Math.PI / 180; startLng = startLng * Math.PI / 180;
    destLat = destLat * Math.PI / 180; destLng = destLng * Math.PI / 180;
    const y = Math.sin(destLng - startLng) * Math.cos(destLat);
    const x = Math.cos(startLat) * Math.sin(destLat) - Math.sin(startLat) * Math.cos(destLat) * Math.cos(destLng - startLng);
    return ((Math.atan2(y, x) * 180 / Math.PI) + 360) % 360;
}

// --- Check-in & Setup Logic ---

function buildSeatMap() {
    seatGrid.innerHTML = '';
    const routeId = routeSelect.value;
    const duration = durationSelect.value;
    if (!routeId) return;
    
    const routeData = routesDatabase[duration].find(r => r.id === routeId);
    const planeData = planes[routeData.plane];
    
    // Reset classes
    seatMapContainer.className = 'seat-map-container';
    seatGrid.className = 'seat-grid';
    selectedSeat = null;
    selectedSeatText.textContent = "Nessuno";
    checkFormValidity();
    
    seatMapContainer.classList.add(`shape-${planeData.type}`);
    seatGrid.classList.add(`grid-${planeData.type}`);
    
    let rows, cols;
    if (planeData.type === 'jet') {
        rows = 10; cols = ['A', 'B', 'C', 'aisle', 'D', 'E', 'F'];
    } else if (planeData.type === 'concorde') {
        rows = 15; cols = ['A', 'B', 'aisle', 'C', 'D'];
    } else if (planeData.type === 'f35') {
        rows = 2; cols = ['A'];
    }

    for (let r = 1; r <= rows; r++) {
        cols.forEach(c => {
            const el = document.createElement('div');
            if (c === 'aisle') {
                el.className = 'seat aisle';
            } else {
                el.className = 'seat';
                el.textContent = `${r}${c}`;
                // Random occupancy logic
                if (Math.random() < 0.4 && !(planeData.type === 'f35' && r===1)) {
                    el.classList.add('occupied');
                } else {
                    el.addEventListener('click', () => selectSeat(el, `${r}${c}`));
                }
            }
            seatGrid.appendChild(el);
        });
    }
}

function selectSeat(element, seatCode) {
    document.querySelectorAll('.seat').forEach(s => s.classList.remove('selected'));
    element.classList.add('selected');
    selectedSeat = seatCode;
    selectedSeatText.textContent = seatCode;
    checkFormValidity();
}

function checkFormValidity() {
    if (passengerNameInput.value.trim() !== '' && passengerSubjectInput.value.trim() !== '' && selectedSeat !== null) {
        generateTicketBtn.disabled = false;
    } else {
        generateTicketBtn.disabled = true;
    }
}

passengerNameInput.addEventListener('input', checkFormValidity);
passengerSubjectInput.addEventListener('input', checkFormValidity);

function populateRoutes() {
    const duration = durationSelect.value;
    const routes = routesDatabase[duration] || [];
    routeSelect.innerHTML = '';
    routes.forEach(r => {
        const fromApt = airports[r.from];
        const toApt = airports[r.to];
        const opt = document.createElement('option');
        opt.value = r.id;
        opt.textContent = `${fromApt.name} (${r.from}) ➔ ${toApt.name} (${r.to}) - ${r.plane}`;
        routeSelect.appendChild(opt);
    });
    buildSeatMap(); // rebuild seat map on route change
}

durationSelect.addEventListener('change', populateRoutes);
routeSelect.addEventListener('change', buildSeatMap);

populateRoutes(); // Init

// Generate Ticket
generateTicketBtn.addEventListener('click', () => {
    const duration = durationSelect.value;
    const routeData = routesDatabase[duration].find(r => r.id === routeSelect.value);
    
    currentRoute = {
        from: airports[routeData.from], fromCode: routeData.from,
        to: airports[routeData.to], toCode: routeData.to,
        plane: routeData.plane
    };
    currentDuration = parseInt(duration) * 60;
    
    // Fill Ticket Data
    document.getElementById('bp-passenger-name').textContent = passengerNameInput.value;
    document.getElementById('bp-passenger-subject').textContent = passengerSubjectInput.value;
    document.getElementById('bp-from-code').textContent = currentRoute.fromCode;
    document.getElementById('bp-from-name').textContent = currentRoute.from.name;
    document.getElementById('bp-to-code').textContent = currentRoute.toCode;
    document.getElementById('bp-to-name').textContent = currentRoute.to.name;
    document.getElementById('bp-date').textContent = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }).toUpperCase();
    document.getElementById('bp-seat').textContent = selectedSeat;
    document.getElementById('bp-stub-seat').textContent = selectedSeat;
    
    // Switch to Ticket View
    setupFormPanel.classList.add('hidden');
    boardingPassContainer.classList.remove('hidden');
    boardingPassContainer.style.visibility = 'visible';
    
    // GSAP Timeline for Ticket Print
    const tl = gsap.timeline();
    tl.to(boardingPassContainer, { opacity: 1, duration: 0.3 })
      .fromTo(boardingPass, 
        { y: '100vh', rotationX: 45, opacity: 0 }, 
        { y: '0vh', rotationX: 0, opacity: 1, duration: 1.2, ease: "back.out(1.2)" }
      );
});

// Board (Tear Ticket via GSAP)
boardBtn.addEventListener('click', () => {
    const bpMain = document.getElementById('bp-main');
    const bpStub = document.getElementById('bp-stub');
    const tearLine = document.querySelector('.pass-tear-line');
    
    // GSAP Tear Animation
    const tl = gsap.timeline({
        onComplete: () => {
            checkinOverlay.classList.add('hidden');
            flightUi.classList.remove('hidden');
            hudOverlay.classList.remove('hidden');
            boardingPassContainer.style.opacity = 0;
            boardingPassContainer.style.visibility = 'hidden';
            startFlight();
        }
    });

    // 1. Hide tear line, 2. Move main part left and stub right, 3. Drop down
    tl.to(tearLine, { opacity: 0, duration: 0.1 })
      .to(bpStub, { x: 150, y: 50, rotationZ: 15, duration: 0.6, ease: "power2.inOut" }, "tear")
      .to(bpMain, { x: -50, rotationZ: -5, duration: 0.6, ease: "power2.inOut" }, "tear")
      .to(boardingPass, { y: '100vh', opacity: 0, duration: 0.8, ease: "power3.in" }, "+=0.3");
});

// --- Flight & HUD Logic ---

function startFlight() {
    isFlying = true;
    timeLeft = currentDuration;
    
    const pomValue = pomodoroSelect.value;
    if (pomValue !== 'none') {
        pomodoroEnabled = true;
        const parts = pomValue.split('-');
        studyDuration = parseInt(parts[0]) * 60;
        breakDuration = parseInt(parts[1]) * 60;
    } else {
        pomodoroEnabled = false;
    }
    currentPomodoroTime = 0;
    isRefueling = false;
    refuelOverlay.classList.add('hidden');
    
    document.getElementById('flight-route-text').textContent = `${currentRoute.from.name} ➔ ${currentRoute.to.name}`;
    document.getElementById('flight-plane-text').textContent = currentRoute.plane;
    
    
    curvePoints = getCurvePoints(currentRoute.from.coords, currentRoute.to.coords, 500);
    
    // Glowing Path Arc 3D
    globe.arcsData([{
        startLat: currentRoute.from.coords[0],
        startLng: currentRoute.from.coords[1],
        endLat: currentRoute.to.coords[0],
        endLng: currentRoute.to.coords[1],
        color: '#818cf8'
    }])
    .arcColor('color')
    .arcDashLength(0.5)
    .arcDashGap(0.1)
    .arcDashAnimateTime(currentDuration * 1000)
    .arcAltitude(0.05)
    .arcStroke(2);
    
    // 2D Line and Marker
    if (flightPath2D) map2d.removeLayer(flightPath2D);
    if (myPlaneMarker2D) map2d.removeLayer(myPlaneMarker2D);
    
    flightPath2D = L.polyline(curvePoints, {
        color: '#818cf8', weight: 5, dashArray: '10, 15', opacity: 0.9, className: 'glowing-path', lineCap: 'round'
    }).addTo(map2d);
    
    const planeData = planes[currentRoute.plane];
    const icon2D = L.divIcon({ html: planeData.svg, className: 'plane-icon', iconSize: [50, 50], iconAnchor: [25, 25] });
    myPlaneMarker2D = L.marker(curvePoints[0], { icon: icon2D, zIndexOffset: 1000 }).addTo(map2d);
    
    // Initial zoom
    if (cameraMode.startsWith('2D')) {
        map2d.setView(curvePoints[0], 6);
    } else {
        globe.pointOfView({ lat: curvePoints[0][0], lng: curvePoints[0][1], altitude: 1.5 }, 1000);
    }
    globe.controls().autoRotate = false;
    
    myFlightRef = push(ref(db, 'flights'));
    myFlightId = myFlightRef.key;
    
    onDisconnect(myFlightRef).remove();
    
    set(myFlightRef, {
        name: passengerNameInput.value,
        subject: passengerSubjectInput.value,
        from: currentRoute.fromCode,
        to: currentRoute.toCode,
        plane: currentRoute.plane,
        progress: 0,
        rank: calculateRank(myTotalHours)
    });
    
    timerInterval = setInterval(flightTick, 1000);
    flightTick(); 
}

function flightTick() {
    if (isRefueling) {
        currentPomodoroTime++;
        const breakLeft = breakDuration - currentPomodoroTime;
        if (breakLeft <= 0) {
            isRefueling = false;
            currentPomodoroTime = 0;
            refuelOverlay.classList.add('hidden');
        } else {
            const rm = Math.floor(breakLeft / 60);
            const rs = breakLeft % 60;
            refuelTimerUI.textContent = `${rm.toString().padStart(2, '0')}:${rs.toString().padStart(2, '0')}`;
        }
        return; // Pause flight progress during refuel
    }

    if (pomodoroEnabled) {
        currentPomodoroTime++;
        if (currentPomodoroTime >= studyDuration) {
            isRefueling = true;
            currentPomodoroTime = 0;
            refuelOverlay.classList.remove('hidden');
            const rm = Math.floor(breakDuration / 60);
            const rs = breakDuration % 60;
            refuelTimerUI.textContent = `${rm.toString().padStart(2, '0')}:${rs.toString().padStart(2, '0')}`;
            return;
        }
    }

    if (timeLeft > 0) {
        timeLeft--;
        const progress = (currentDuration - timeLeft) / currentDuration;
        
        // Timer UI
        const h = Math.floor(timeLeft / 3600);
        const m = Math.floor((timeLeft % 3600) / 60);
        const s = timeLeft % 60;
        timeDisplay.textContent = h > 0 ? `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}` : `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
        progressFill.style.width = `${progress * 100}%`;
        
        // Plane Position
        const targetIndex = Math.min(Math.floor(progress * curvePoints.length), curvePoints.length - 1);
        const currentPos = curvePoints[targetIndex];
        
        // --- Meteo Dinamico ---
        fetchWeatherForCoordinates(currentPos[0], currentPos[1]);
        
        let bearing = 0;
        if (targetIndex < curvePoints.length - 1) {
            const nextPos = curvePoints[targetIndex + 1];
            bearing = calculateBearing(currentPos[0], currentPos[1], nextPos[0], nextPos[1]);
        }
        
        myLocalPlane = {
            type: 'plane',
            id: 'me',
            lat: currentPos[0],
            lng: currentPos[1],
            bearing: bearing,
            svg: planes[currentRoute.plane].svg,
            flightData: {
                name: passengerNameInput.value,
                subject: passengerSubjectInput.value,
                from: currentRoute.fromCode,
                to: currentRoute.toCode,
                rank: calculateRank(myTotalHours)
            }
        };
        updateGlobeElements();
        
        // 2D Plane update
        if (myPlaneMarker2D) {
            myPlaneMarker2D.setLatLng(currentPos);
            const planeElement = myPlaneMarker2D.getElement().querySelector('svg');
            if (planeElement) planeElement.style.transform = `rotate(${bearing}deg)`;
        }
        
        // Dynamic Camera Tracking
        if (cameraMode === '3D_FOCUS') {
            globe.pointOfView({ lat: currentPos[0], lng: currentPos[1], altitude: 1.5 }, 0);
        } else if (cameraMode === '2D_FOCUS') {
            map2d.panTo(currentPos, {animate: true, duration: 1});
        }
        
        // Update HUD Math
        const maxAlt = 35000;
        let currentAlt = 0;
        if (progress < 0.1) currentAlt = (progress / 0.1) * maxAlt;
        else if (progress > 0.9) currentAlt = ((1 - progress) / 0.1) * maxAlt;
        else currentAlt = maxAlt;
        
        const maxSpeed = planes[currentRoute.plane].cruiseSpeed;
        let currentSpeed = maxSpeed;
        if (progress < 0.05) currentSpeed = (progress / 0.05) * maxSpeed;
        if (progress > 0.95) currentSpeed = ((1 - progress) / 0.05) * maxSpeed;
        
        const distRemaining = totalDistance * (1 - progress);

        document.getElementById('hud-alt').textContent = Math.floor(currentAlt).toLocaleString();
        document.getElementById('hud-spd').textContent = Math.floor(currentSpeed).toLocaleString();
        document.getElementById('hud-dist').textContent = Math.floor(distRemaining).toLocaleString();
        
        if (myFlightRef) {
            update(myFlightRef, { progress: progress });
        }
    } else {
        endFlight(true);
    }
}

// --- Dynamic Weather Logic ---
let lastWeatherFetchTime = 0;
async function fetchWeatherForCoordinates(lat, lon) {
    const now = Date.now();
    // Esegui la fetch al massimo una volta ogni 3 minuti (180000 ms)
    if (now - lastWeatherFetchTime < 180000) return;
    lastWeatherFetchTime = now;

    try {
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`);
        const data = await res.json();
        const cw = data.current_weather;
        if (!cw) return;
        
        let icon = "☀️";
        let condition = "clear";
        const code = cw.weathercode;

        // WMO Weather codes
        if (code >= 1 && code <= 3) { icon = "☁️"; condition = "cloudy"; }
        else if (code >= 45 && code <= 48) { icon = "🌫️"; condition = "cloudy"; }
        else if (code >= 51 && code <= 67) { icon = "🌧️"; condition = "rainy"; }
        else if (code >= 71 && code <= 77) { icon = "❄️"; condition = "snowy"; }
        else if (code >= 95) { icon = "⛈️"; condition = "rainy"; }

        document.getElementById('weather-icon').textContent = icon;
        document.getElementById('weather-temp').textContent = `${Math.round(cw.temperature)}°C`;

        const overlay = document.getElementById('weather-overlay');
        overlay.className = 'weather-overlay'; // reset
        if (condition === "rainy") overlay.classList.add('weather-rainy');
        else if (condition === "cloudy") overlay.classList.add('weather-cloudy');
        else if (condition === "snowy") overlay.classList.add('weather-snowy');

    } catch (e) {
        console.error("Errore meteo", e);
    }
}

function endFlight(isNatural = false) {
    clearInterval(timerInterval);
    if (myFlightRef) {
        remove(myFlightRef);
        myFlightRef = null;
    }
    isFlying = false;
    
    // Salva Ore se Loggato e assegna Medaglie
    if (currentUser && isNatural) {
        myTotalHours += (currentDuration / 3600);
        
        if (!myMedals.includes('first_flight')) myMedals.push('first_flight');
        if (myTotalHours >= 5 && !myMedals.includes('nerd')) myMedals.push('nerd');
        const hour = new Date().getHours();
        if (hour >= 0 && hour <= 5 && !myMedals.includes('night_owl')) myMedals.push('night_owl');
        
        update(ref(db, 'users/' + currentUser.uid), { totalHours: myTotalHours, rank: calculateRank(myTotalHours), medals: myMedals });
        
        // Landing Celebration
        refuelOverlay.classList.remove('hidden');
        refuelOverlay.innerHTML = `
            <h1 style="color:#10b981; font-size:4rem; margin-bottom:1rem; text-align:center; text-transform:uppercase; letter-spacing:4px; text-shadow:0 0 20px rgba(16,185,129,0.5);">ATTERRAGGIO COMPLETATO</h1>
            <h2 style="color:#f8fafc; font-weight:400; margin-bottom: 2rem; text-align:center;">Hai guadagnato ${(currentDuration/3600).toFixed(2)} XP! 🎉</h2>
            <button class="action-btn primary" onclick="document.getElementById('refuel-overlay').classList.add('hidden');">Torna all'Hangar</button>
        `;
    }
    
    myLocalPlane = null;
    globe.arcsData([]);
    if (cameraMode === '3D_FREE') globe.controls().autoRotate = true;
    updateGlobeElements();
    
    if (flightPath2D) map2d.removeLayer(flightPath2D);
    if (myPlaneMarker2D) map2d.removeLayer(myPlaneMarker2D);
    
    document.getElementById('flight-route-text').textContent = isNatural ? "Atterrati! 🎉" : "Volo resettato.";
    document.getElementById('flight-plane-text').textContent = isNatural ? "Benvenuto a " + currentRoute.to.name : "Nessuno";
    document.getElementById('hud-alt').textContent = "0";
    document.getElementById('hud-spd').textContent = "0";
    document.getElementById('hud-dist').textContent = "0";
    pauseBtn.classList.add('hidden');
    cabinAudio.pause();
    toggleSoundBtn.textContent = "🔊 Cabina: OFF";
    toggleSoundBtn.classList.remove('primary');
    map2d.setView([40, -30], 3); 
}

// --- Controls ---
pauseBtn.addEventListener('click', () => {
    if (isFlying) {
        clearInterval(timerInterval);
        isFlying = false;
        pauseBtn.textContent = "Riprendi Volo";
        cabinAudio.pause();
    } else {
        timerInterval = setInterval(flightTick, 1000);
        isFlying = true;
        pauseBtn.textContent = "Pausa Volo";
        if (toggleSoundBtn.textContent.includes("ON")) cabinAudio.play();
    }
});

resetBtn.addEventListener('click', () => {
    endFlight(false);
    flightUi.classList.add('hidden');
    hudOverlay.classList.add('hidden');
    
    // Reset Checkin Modal
    passengerNameInput.value = '';
    passengerSubjectInput.value = '';
    selectedSeat = null;
    generateTicketBtn.disabled = true;
    selectedSeatText.textContent = "Nessuno";
    buildSeatMap(); 
    
    setupFormPanel.classList.remove('hidden');
    boardingPassContainer.classList.add('hidden');
    boardingPass.classList.remove('tear-animation');
    checkinOverlay.classList.remove('hidden');
});

skipRefuelBtn.addEventListener('click', () => {
    isRefueling = false;
    currentPomodoroTime = 0;
    refuelOverlay.classList.add('hidden');
});

toggleSoundBtn.addEventListener('click', () => {
    if (cabinAudio.paused) {
        cabinAudio.play();
        toggleSoundBtn.textContent = "🔊 Cabina: ON";
        toggleSoundBtn.classList.add('primary');
    } else {
        cabinAudio.pause();
        toggleSoundBtn.textContent = "🔊 Cabina: OFF";
        toggleSoundBtn.classList.remove('primary');
    }
});
