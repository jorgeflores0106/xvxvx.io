// --- Configuración MQTT ---
const BROKER_HOST = '60eed51709a44eea9c3aa381a77f23d6.s1.eu.hivemq.cloud';
const BROKER_PORT = 8884;
const CLIENT_ID = 'ClienteWeb_Gas_' + Math.floor(Math.random() * 10000);
const USERNAME = 'Maxito';
const PASSWORD = 'Rasarm1602';
const KEEP_ALIVE_INTERVAL = 60;

// --- Tópicos ---
const TOPIC_MQ4 = 'gases/monitor/mq4';
const TOPIC_MQ2 = 'gases/monitor/mq2';
const TOPIC_MQ5 = 'gases/monitor/mq5';
const TOPIC_PROMEDIO = 'gases/monitor/promedio';


// Elementos HTML
const statusDisplay = document.getElementById('status-display');

const mq4Value = document.getElementById('mq4-value');
const mq2Value = document.getElementById('mq2-value');
const mq5Value = document.getElementById('mq5-value');
const connectBtn = document.getElementById('connect-btn');
const disconnectBtn = document.getElementById('disconnect-btn');

let client = null;
let isConnected = false;

// --- UI ---
function updateStatus(status, isError = false) {
    statusDisplay.textContent = status;
    statusDisplay.className = 'p-2 text-sm font-medium rounded-lg text-center';
    if (isConnected) {
        statusDisplay.classList.add('bg-green-100', 'text-green-700');
    } else if (isError) {
        statusDisplay.classList.add('bg-red-200', 'text-red-800');
    } else {
        statusDisplay.classList.add('bg-yellow-100', 'text-yellow-700');
    }
}

function showMessage(msg, type = 'info') {
    console.log(`[${type}] ${msg}`);
}

// --- MQTT Callbacks ---
function onMessageArrived(message) {
    const topic = message.destinationName;
    const value = parseFloat(message.payloadString.trim());

    if (isNaN(value)) return;

    if (topic === TOPIC_MQ4) mq4Value.textContent = value;
    if (topic === TOPIC_MQ2) mq2Value.textContent = value;
    if (topic === TOPIC_MQ5) mq5Value.textContent = value;
}

function onConnect() {
    isConnected = true;
    updateStatus("Conectado a MQTT ✅");

    client.subscribe(TOPIC_MQ4);
    client.subscribe(TOPIC_MQ2);
    client.subscribe(TOPIC_MQ5);
}

// --- Conexión ---
function connectToMqtt() {
    client = new Paho.MQTT.Client(BROKER_HOST, BROKER_PORT, "/mqtt", CLIENT_ID);
    client.onMessageArrived = onMessageArrived;
    client.onConnectionLost = () => updateStatus("Conexión perdida ❌", true);

    const options = {
        useSSL: true,
        userName: USERNAME,
        password: PASSWORD,
        keepAliveInterval: KEEP_ALIVE_INTERVAL,
        timeout: 5,
        onSuccess: onConnect,
        onFailure: (e) => updateStatus("Error: " + e.errorMessage, true)
    };
    client.connect(options);
}

function disconnectFromMqtt() {
    if (client && client.isConnected()) {
        client.disconnect();
        isConnected = false;
        updateStatus("Desconectado ❌");
    }
}

// --- Botones ---
connectBtn.addEventListener('click', connectToMqtt);
disconnectBtn.addEventListener('click', disconnectFromMqtt);
