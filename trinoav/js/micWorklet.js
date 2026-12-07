/* ==========================================================================
   TRINO AV — AUDIOWORKLET PROCESSOR PARA CAPTURA DE MICRÓFONO
   Corre en el hilo de audio y entrega bloques Float32Array sin copias.
   ========================================================================== */
class TrinoMicCaptureProcessor extends AudioWorkletProcessor {
  constructor(options) {
    super();
    const opts = (options && options.processorOptions) || {};
    this.chunkSize = Math.max(256, Math.round(Number(opts.chunkSize) || 2048));
    this.buffer = new Float32Array(this.chunkSize);
    this.offset = 0;
    this.stopped = false;
    this.port.onmessage = (ev) => {
      if (ev.data === "stop") this.stopped = true;
    };
  }

  process(inputs) {
    if (this.stopped) return false;
    const input = inputs && inputs[0] && inputs[0][0];
    if (!input || !input.length) return true;

    let readPos = 0;
    const len = input.length;
    while (readPos < len) {
      const space = this.chunkSize - this.offset;
      const take = Math.min(space, len - readPos);
      this.buffer.set(input.subarray(readPos, readPos + take), this.offset);
      this.offset += take;
      readPos += take;

      if (this.offset >= this.chunkSize) {
        const out = this.buffer;
        const blockEndTime = currentTime + readPos / sampleRate;
        const blockStartTime = blockEndTime - this.chunkSize / sampleRate;
        this.port.postMessage(
          {
            samples: out,
            sampleRate,
            blockStartTime,
            blockEndTime,
          },
          [out.buffer]
        );
        this.buffer = new Float32Array(this.chunkSize);
        this.offset = 0;
      }
    }
    return true;
  }
}

registerProcessor("trino-mic-capture", TrinoMicCaptureProcessor);
