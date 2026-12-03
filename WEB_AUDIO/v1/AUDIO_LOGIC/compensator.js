class Compensator extends AudioWorkletProcessor {
  constructor() {
    super();
    this.envIn = 0;
    this.envOut = 0;
    this.gain = 1;

    const coef = (ms) => 1 - Math.exp(-1 / (sampleRate * ms / 1000));
    this.aEnv  = coef(50);
    this.aDown = coef(20);
    this.aUp   = coef(100);
    this.maxGain = 4;
  }

  process(inputs, outputs) {
    const dry = inputs[0][0];
    const wet = inputs[1];
    const out = outputs[0];
    if (!wet || wet.length === 0 || out.length === 0) return true;

    const nCh = Math.min(wet.length, out.length);
    const frames = out[0].length;

    for (let i = 0; i < frames; i++) {
      const d = dry ? dry[i] : 0;

      let w2 = 0;
      for (let c = 0; c < nCh; c++) w2 += wet[c][i] * wet[c][i];
      w2 /= nCh;                       // potenza media per canale

      this.envIn  += this.aEnv * (d * d - this.envIn);
      this.envOut += this.aEnv * (w2 - this.envOut);

      if (this.envOut > 1e-8 && this.envIn > 1e-8) {
        const target = Math.min(Math.sqrt(this.envIn / this.envOut), this.maxGain);
        const a = target < this.gain ? this.aDown : this.aUp;
        this.gain += a * (target - this.gain);
      }

      for (let c = 0; c < nCh; c++) out[c][i] = wet[c][i] * this.gain;
    }
    return true;
  }
}
registerProcessor("compensator", Compensator);