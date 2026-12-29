// "Saltwater Postcard" — original eight-bar loop in A, 112.5 BPM.
// Each bar has a bass root, a three-note offbeat chord and a sixteenth-note melody.
const score = [
  [38, [57, 61, 66], [[0,76,2], [3,78,1], [4,81,3], [9,78,2], [12,73,3]]],
  [40, [56, 61, 64], [[2,71,2], [5,73,1], [6,76,4], [12,71,1], [14,73,2]]],
  [37, [56, 59, 64], [[0,76,2], [3,80,1], [4,83,3], [9,80,2], [12,76,3]]],
  [42, [57, 61, 64], [[2,73,2], [5,76,1], [6,78,5], [13,76,1], [14,73,2]]],
  [35, [57, 62, 66], [[0,74,3], [4,78,2], [7,81,3], [10,78,2], [13,74,2]]],
  [40, [56, 62, 66], [[0,71,2], [3,74,1], [4,78,3], [8,76,2], [11,74,2], [14,71,2]]],
  [33, [56, 61, 64], [[0,73,3], [4,76,3], [8,81,5]]],
  [40, [56, 59, 62], [[2,80,2], [5,76,2], [8,71,2], [12,73,1], [14,74,1]]],
]

// Start time in ms, MIDI note, length in ms, optional glide target.
const cues = {
  insert: [[0,51,32,35],[36,63,38,29]],
  eject: [[0,43,43,58],[57,66,52,45]],
  start: [[0,69,90], [75,73,90], [150,76,90], [225,78,200]],
  jump: [[0,61,120,79], [92,79,60,81]],
  coin: [[0,85,60], [55,90,160]],
  land: [[0,49,58,36]],
  select: [[0,76,52], [45,81,75]],
  checkpoint: [[0,74,120], [85,78,120], [170,81,120], [255,85,280]],
  hurt: [[0,65,85,55], [85,58,150,41]],
  finish: [[0,76,100], [100,78,100], [200,81,235], [460,85,100], [560,83,90],
    [660,81,440], [660,73,380], [660,69,340]],
  pause: [[0,76,80], [75,71,120]],
}

// Render once into mono buffers. Playback and looping stay on the audio clock.
const rate = 24000
function note(samples, ms, pitch, length, volume, target = pitch, pulse = 0) {
  const start = Math.round(ms * rate / 1000)
  const count = Math.round(length * rate / 1000)
  let step = 440 * 2 ** ((pitch - 69) / 12) / rate
  const slide = (440 * 2 ** ((target - 69) / 12) / rate - step) / count
  let phase = 0
  for (let i = 0; i < count; i++) {
    const tri = 1 - 4 * Math.abs(phase - .5)
    const chip = tri + pulse * (Math.max(-1, Math.min(1, tri * 4)) - tri)
    const envelope = Math.min(1, i / 96, (count - i) / 440) * (1 - i / count)
    samples[start + i] += chip * volume * envelope
    phase = (phase + step) % 1
    step += slide
  }
}

function soundtrack(ctx) {
  const tick = 3200
  const buffer = ctx.createBuffer(1, score.length * 16 * tick, rate)
  const data = buffer.getChannelData(0)
  score.forEach(([root, chord, melody], bar) => {
    const time = beat => (bar * 16 + beat) * tick * 1000 / rate
    for (const [beat, pitch, duration] of melody) {
      note(data, time(beat), pitch, duration * 124, .056, pitch, .55)
      if (beat + duration + 3 <= 16) note(data, time(beat + 3), pitch, duration * 120, .011)
    }
    for (const beat of [0, 6, 8, 14]) {
      note(data, time(beat), root + (beat === 6 ? 7 : beat === 14 ? 12 : 0), beat % 8 ? 207 : 456, .083)
    }
    for (const beat of [2, 10]) {
      chord.forEach((pitch, i) => note(data, time(beat) + i * 13, pitch, 198, .022, pitch, .24))
    }
    for (const beat of [0, 8]) note(data, time(beat), 50, 106, .062, 25)
    // Short filtered noise for a brushed backbeat and a quieter shaker.
    for (const beat of [2, 4, 6, 10, 12, 14]) {
      const clap = beat % 8 === 4
      const n = clap ? 1750 : 790
      const start = (bar * 16 + beat) * tick
      let noise = 0
      for (let i = 0; i < n; i++) {
        const next = Math.random() * 2 - 1
        data[start + i] += (next + (clap ? .55 : -.65) * noise) * (clap ? .025 : .012) * (1 - i / n) ** 2
        noise = next
      }
    }
  })
  return buffer
}

function effect(ctx, name) {
  const notes = cues[name]
  const end = Math.max(...notes.map(([ms, , length]) => ms + length))
  const buffer = ctx.createBuffer(1, Math.ceil(end * rate / 1000), rate)
  const volume = name === 'land' ? .06 : name === 'finish' ? .082 : .115
  for (const [ms, pitch, length, target] of notes) {
    note(buffer.getChannelData(0), ms, pitch, length, volume, target, name === 'hurt' ? .75 : .36)
  }
  return buffer
}

export function createSound() {
  let ctx, song, loop, enabled = false, playing = false, disposed = false
  let offset = 0, started = 0
  const buffers = new Map()
  const active = new Map()

  function play(buffer, repeat = false) {
    const source = ctx.createBufferSource()
    const gain = ctx.createGain()
    source.buffer = buffer
    source.loop = repeat
    source.connect(gain).connect(ctx.destination)
    const now = ctx.currentTime
    if (repeat) {
      started = now
      gain.gain.setValueAtTime(0, now)
      gain.gain.linearRampToValueAtTime(1, now + .025)
    }
    source.start(now, repeat ? offset : 0)
    return { source, gain, now }
  }

  function stop(voice) {
    const now = ctx.currentTime
    voice.gain.gain.cancelScheduledValues(now)
    voice.gain.gain.setTargetAtTime(0, now, .004)
    voice.source.stop(now + .022)
  }

  function sync() {
    if (!ctx) return
    if (!enabled || document.hidden) {
      for (const voice of active.values()) voice.source.stop()
      active.clear()
      if (loop) {
        offset = (offset + ctx.currentTime - started) % song.duration
        loop.source.stop()
        loop = null
      }
      ctx.suspend().catch(() => {})
      return
    }
    ctx.resume().catch(() => {})
    if (playing && !loop) {
      song ??= soundtrack(ctx)
      loop = play(song, true)
    } else if (!playing && loop) {
      offset = (offset + ctx.currentTime - started) % song.duration
      stop(loop)
      loop = null
    }
  }

  document.addEventListener('visibilitychange', sync)
  return {
    enable(on) {
      if (disposed) return
      enabled = Boolean(on)
      if (enabled && !ctx) {
        const Audio = window.AudioContext || window.webkitAudioContext
        if (!Audio) return
        try { ctx = new Audio() } catch { return }
      }
      sync()
    },
    music(on) {
      if (playing === Boolean(on)) return
      playing = Boolean(on)
      sync()
    },
    hit(name) {
      if (!enabled || !ctx || document.hidden || !Object.hasOwn(cues, name)) return
      const prior = active.get(name)
      if (prior && ctx.currentTime - prior.now < .04) return
      if (prior) stop(prior)
      if (!buffers.has(name)) buffers.set(name, effect(ctx, name))
      const voice = play(buffers.get(name))
      active.set(name, voice)
      voice.source.onended = () => {
        if (active.get(name) === voice) active.delete(name)
      }
    },
    dispose() {
      disposed = true
      document.removeEventListener('visibilitychange', sync)
      ctx?.close().catch(() => {})
      ctx = loop = song = null
      active.clear()
      buffers.clear()
    },
  }
}
