const canvas = document.getElementById("vizCanvas");
const ctx = canvas.getContext("2d");
let circles = [];

function log(msg) {
    const box = document.getElementById("logs");
    box.innerHTML += msg + "<br>";
    box.scrollTop = box.scrollHeight;
}

function clearViz() {
    ctx.fillStyle = "#05060A";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawCircle(x, y, color) {
    ctx.shadowBlur = 22;
    ctx.shadowColor = color;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 25, 0, Math.PI * 2);
    ctx.fill();
}

function updateState(id, state) {
    const colors = {
        READY: "#facc15",
        RUNNING: "#16a34a",
        WAITING: "#c084fc",
        TERMINATED: "#f43f5e",
        DEFAULT: "#64748b"
    };

    circles[id].color = colors[state];
    circles[id].state = state;
    render();
}

function render() {
    clearViz();
    circles.forEach(c => drawCircle(c.x, c.y, c.color));
}

function createCircles(n) {
    circles = [];
    let spacing = canvas.width / (n + 1);

    for (let i = 0; i < n; i++) {
        circles.push({
            x: spacing * (i + 1),
            y: 150,
            color: "#64748b",
            state: "DEFAULT"
        });
    }
    render();
}

const delay = ms => new Promise(res => setTimeout(res, ms));

async function runModel() {
    document.getElementById("logs").innerHTML = "";
    const model = document.getElementById("model").value;
    const n = parseInt(document.getElementById("threadCount").value);

    createCircles(n);
    log("=== " + model + " Running ===");

    if (model === "Many-to-One") await manyToOne(n);
    if (model === "One-to-One") await oneToOne(n);
    if (model === "Many-to-Many") await manyToMany(n);
}

/* ------------------ Many-to-One ------------------ */
async function manyToOne(n) {
    for (let i = 0; i < n; i++) {
        updateState(i, "READY");
        log(`Thread ${i}: READY`);
        await delay(300);
    }

    for (let i = 0; i < n; i++) {
        updateState(i, "RUNNING");
        log(`Thread ${i}: RUNNING`);
        await delay(900);

        updateState(i, "TERMINATED");
        log(`Thread ${i}: TERMINATED`);
    }
}

/* ------------------ One-to-One (CORRECT MODEL) ------------------ */
async function oneToOne(n) {
    let tasks = [];

    for (let i = 0; i < n; i++) {
        tasks.push(runOneToOneThread(i));
    }

    await Promise.all(tasks);
}

async function runOneToOneThread(i) {
    updateState(i, "READY");
    log(`Thread ${i}: READY`);
    await delay(200);

    updateState(i, "RUNNING");
    log(`Thread ${i}: RUNNING`);
    await delay(700 + Math.random() * 400);

    updateState(i, "TERMINATED");
    log(`Thread ${i}: TERMINATED`);
}

/* ------------------ Many-to-Many ------------------ */
async function manyToMany(n) {
    let running = 0;
    let max = 3;
    let tasks = [];

    async function runThread(i) {
        updateState(i, "READY");
        log(`Thread ${i}: READY`);
        await delay(200);

        updateState(i, "WAITING");
        log(`Thread ${i}: WAITING`);

        while (running >= max) await delay(50);
        running++;

        updateState(i, "RUNNING");
        log(`Thread ${i}: RUNNING`);
        await delay(800);

        running--;
        updateState(i, "TERMINATED");
        log(`Thread ${i}: TERMINATED`);
    }

    for (let i = 0; i < n; i++) {
        tasks.push(runThread(i));
    }

    await Promise.all(tasks);
}

/* ------------------ Semaphore Demo ------------------ */
async function runSemaphore() {
    log("=== Semaphore Demo Started ===");
    let sem = 1;

    async function semThread(i) {
        log(`Thread ${i} waiting...`);
        while (sem === 0) await delay(50);

        sem = 0;
        log(`Thread ${i} ENTERED`);
        await delay(600);
        log(`Thread ${i} EXITED`);
        sem = 1;
    }

    await Promise.all([semThread(1), semThread(2), semThread(3), semThread(4)]);
    log("=== Semaphore Demo Finished ===");
}

/* ------------------ Monitor Demo ------------------ */
async function runMonitor() {
    log("=== Monitor Demo Started ===");
    let resource = false;

    async function consumer() {
        log("Consumer waiting...");
        while (!resource) await delay(50);
        log("Consumer consumed ✔");
    }

    async function producer() {
        await delay(600);
        resource = true;
        log("Producer produced ✔");
    }

    await Promise.all([consumer(), producer()]);
    log("=== Monitor Demo Finished ===");
}
