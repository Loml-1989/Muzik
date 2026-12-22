const file = document.getElementById("file"); // file uploader
const audio = document.getElementById("audio"); // you play audio through this
const canvas = document.getElementById("canvas"); // the tag we draw our visualizer to
const ctx = canvas.getContext("2d"); // allows us to draw to the canvas
const title = document.querySelector("h1");
const playBtn = document.getElementById("play");
const seek = document.getElementById("seek");
const volume = document.getElementById("volume");
const time = document.getElementById("time");

file.onchange = () => {
    if (!file.files.length) return

    audio.src = URL.createObjectURL(file.files[0])
    audio.play()
}

playBtn.onclick = () => {
    if (audio.paused) {
        audio.play()
    } else {
        audio.pause()
    }
}

audio.onpause = () => {
    playBtn.textContent = "play"
}

audio.ontimeupdate = () => {
    let mins = Math.floor(audio.currentTime / 60)
    let secs = Math.floor(audio.currentTime % 60)
    if (secs < 10) secs = "0" + secs

    time.textContent = mins + ":" + secs
    seek.value = audio.currentTime / audio.duration * 100 || 0
}

seek.oninput = () => {
    if (audio.duration) audio.currentTime = seek.value / 100 * audio.duration
}

volume.oninput = () => {
    audio.volume = volume.value
}

let audioCtx
let analyzer
let data

audio.onplay = () => {
    playBtn.textContent = "||"

    if (!audioCtx) {
        audioCtx = new AudioContext()

        const source = audioCtx.createMediaElementSource(audio)
        analyzer = audioCtx.createAnalyser()

        source.connect(analyzer)
        analyzer.connect(audioCtx.destination)

        analyzer.fftSize = 8192
        analyzer.smoothingTimeConstant = 0.8

        data = new Uint8Array(analyzer.frequencyBinCount)
        draw()
    }

    audioCtx.resume()
}

function draw() {
    requestAnimationFrame(draw)

    analyzer.getByteFrequencyData(data)
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    for (let i = 0; i < 40; i++) {
        const height = data[i * 50] * 0.7

        ctx.fillStyle = i % 2 ? "#ff9ecb" : "#c9a7ff"
        ctx.fillRect(i * 20, canvas.height - height, 16, height)
    }
}