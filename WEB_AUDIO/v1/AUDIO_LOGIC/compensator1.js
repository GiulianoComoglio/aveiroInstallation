// compensator.js
class Compensator extends AudioWorkletProcessor {
    constructor() {
        super();
        this.envIn = 0;
        this.envOut = 0;
        this.gain = 1;
    }

    process(inputs, outputs) {
        const dry = inputs[0][0];   // n0
        const wet = inputs[1][0];   // n1
        const out = outputs[0][0];
        if (!dry || !wet) return true;

        const a = 0.0005; // smoothing dell'inseguitore di inviluppo

        for (let i = 0; i < out.length; i++) {
            this.envIn  += a * (dry[i] * dry[i] - this.envIn);
            this.envOut += a * (wet[i] * wet[i] - this.envOut);

            if (this.envOut > 1e-8 && this.envIn > 1e-8) {
                const target = Math.min(Math.sqrt(this.envIn / this.envOut), 8);
                this.gain += 0.001 * (target - this.gain);
            }
            out[i] = wet[i] * this.gain;
        }
        return true;
    }
}
registerProcessor("compensator", Compensator);