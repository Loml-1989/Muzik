// const { addTransitionType } = require("react");

const file = document.getElementById("file"); // file uploader
const audio = document.getElementById("audio"); // you play audio through this
const canvas = document.getElementById("canvas"); // the tag we draw our visualizer to
const ctx = canvas.getContext("2d"); // allows us to draw to the canvas

file.onchange = () => {
    if (!file.files.length) return;

    audio.src = URL.createObjectURL(file.files[0]);
}

let audioCtx;
let analyzer;
let data;

audio.onplay = () => {
    if (!audioCtx) {
        audioCtx = new AudioContext();
        
        const source = audioCtx.createMediaElementSource(audio);
        analyzer = audioCtx.createAnalyser();

        source.connect(analyzer)
        analyzer.connect(audioCtx.destination)

        analyzer.fftSize = 8192;
        analyzer.smoothingTimeConstant = 0.9;

        data = new Uint8Array(analyzer.frequencyBinCount);

        console.log(data);
    }

    audioCtx.resume();
    draw();
};

function draw() {
    requestAnimationFrame(draw);

    analyzer.getByteFrequencyData(data);
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const barWidth = canvas.width / data.length;

    for (let i = 0; i < data.length; i++) {
        const height = data[i];

        ctx.fillRect(
            i * barWidth,
            canvas.height - height,
            barWidth - 1,
            height
        );
        ctx.fillStyle = `hsl(${i / data.length * 360 + 5}, 80%, 60%)`;
    }
}