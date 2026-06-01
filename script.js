document.addEventListener('DOMContentLoaded', () => {
    // Reveal Animations
    const observerOptions = { threshold: 0.1 };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

    // Particle Effect
    const createParticles = () => {
        const body = document.body;
        for (let i = 0; i < 50; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            const size = Math.random() * 3 + 1;
            particle.style.cssText = `
                width: ${size}px;
                height: ${size}px;
                left: ${Math.random() * 100}vw;
                top: ${Math.random() * 100}vh;
                opacity: ${Math.random() * 0.5};
                position: fixed;
                background-color: white;
                border-radius: 50%;
                pointer-events: none;
                z-index: -1;
            `;
            
            const duration = Math.random() * 10 + 5;
            particle.animate([
                { transform: 'translateY(0) translateX(0)', opacity: 0.5 },
                { transform: `translateY(-100px) translateX(${Math.random() * 50 - 25}px)`, opacity: 0 }
            ], {
                duration: duration * 1000,
                iterations: Infinity,
                easing: 'ease-in-out'
            });
            body.appendChild(particle);
        }
    };
    createParticles();

    // --- Advanced Audio Engine (Divine Ambient Drone) ---
    const audioBtn = document.getElementById('main-audio-toggle') || document.querySelector('button.audio-toggle');
    let audioCtx = null;
    let masterGain = null;
    let isPlaying = false;

    const initAudio = () => {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        masterGain = audioCtx.createGain();
        masterGain.gain.setValueAtTime(0, audioCtx.currentTime);
        masterGain.connect(audioCtx.destination);

        // 1. Deep Drone (Fundamental)
        const createDrone = (freq, vol) => {
            const osc = audioCtx.createOscillator();
            const g = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
            g.gain.setValueAtTime(vol, audioCtx.currentTime);
            osc.connect(g);
            g.connect(masterGain);
            osc.start();
            
            // Subtle LFO for the drone
            const lfo = audioCtx.createOscillator();
            const lfoGain = audioCtx.createGain();
            lfo.frequency.setValueAtTime(0.1, audioCtx.currentTime);
            lfoGain.gain.setValueAtTime(freq * 0.01, audioCtx.currentTime);
            lfo.connect(lfoGain);
            lfoGain.connect(osc.frequency);
            lfo.start();
        };

        createDrone(55, 0.3);  // A1
        createDrone(110, 0.1); // A2
        createDrone(164.81, 0.05); // E3 (Perfect 5th)

        // 2. Wind/Aether Noise
        const bufferSize = 2 * audioCtx.sampleRate;
        const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            output[i] = Math.random() * 2 - 1;
        }

        const whiteNoise = audioCtx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(400, audioCtx.currentTime);
        filter.Q.setValueAtTime(10, audioCtx.currentTime);

        const noiseGain = audioCtx.createGain();
        noiseGain.gain.setValueAtTime(0.05, audioCtx.currentTime);

        whiteNoise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(masterGain);
        whiteNoise.start();

        // Animate the filter for "breathing" wind
        const animateFilter = () => {
            filter.frequency.exponentialRampToValueAtTime(
                200 + Math.random() * 800, 
                audioCtx.currentTime + 3 + Math.random() * 5
            );
            setTimeout(animateFilter, 4000);
        };
        animateFilter();
    };

    const toggleAudio = () => {
        if (!audioCtx) initAudio();

        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }

        if (!isPlaying) {
            masterGain.gain.linearRampToValueAtTime(0.5, audioCtx.currentTime + 1.5);
            audioBtn.innerHTML = '<span>🔊</span> Sound On';
            isPlaying = true;
        } else {
            masterGain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 1);
            audioBtn.innerHTML = '<span>🔇</span> Sound Off';
            isPlaying = false;
        }
    };

    if (audioBtn) {
        audioBtn.addEventListener('click', toggleAudio);
    }

    // Theme logic
    const body = document.body;
    const currentDayClass = Array.from(body.classList).find(cls => cls.startsWith('day-'));
    if (currentDayClass) {
        const dayNum = parseInt(currentDayClass.split('-')[1]);
        document.querySelectorAll('.timeline-dot').forEach((dot, index) => {
            if (index + 1 <= dayNum) dot.classList.add('active');
        });
    }
});
