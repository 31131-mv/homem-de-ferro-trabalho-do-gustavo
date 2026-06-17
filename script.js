document.addEventListener('DOMContentLoaded', () => {
    
    // --- Configurações e Sons (Gerados via Web Audio API) ---
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    function playSound(type) {
        if (!audioCtx) return;
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        if (type === 'beep') { // Bip curto e agudo (foco, digitação)
            oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
            gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.1);
            oscillator.start();
            oscillator.stop(audioCtx.currentTime + 0.1);
        } else if (type === 'scan') { // Som de sonar (scanner inicial)
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(110, audioCtx.currentTime);
            oscillator.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.5);
            gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
            oscillator.start();
            oscillator.stop(audioCtx.currentTime + 0.5);
        } else if (type === 'denied') { // Som grave (erro)
            oscillator.type = 'sawtooth';
            oscillator.frequency.setValueAtTime(110, audioCtx.currentTime);
            gainNode.gain.setValueAtTime(0.2, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
            oscillator.start();
            oscillator.stop(audioCtx.currentTime + 0.5);
        } else if (type === 'granted') { // Som harmônico (sucesso)
            oscillator.type = 'sine';
            oscillator.frequency.setValueAtTime(440, audioCtx.currentTime);
            oscillator.frequency.setValueAtTime(554.37, audioCtx.currentTime + 0.1);
            oscillator.frequency.setValueAtTime(659.25, audioCtx.currentTime + 0.2);
            gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
            oscillator.start();
            oscillator.stop(audioCtx.currentTime + 0.4);
        }
    }

    // --- Sistema de Partículas do Fundo (Canvas) ---
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    let particles = [];
    const particleCount = 100;
    
    let mouse = { x: null, y: null, radius: 100 };

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.x;
        mouse.y = e.y;
        // Atualiza o brilho holográfico do cursor
        const glow = document.getElementById('cursor-glow');
        glow.style.left = e.x + 'px';
        glow.style.top = e.y + 'px';
    });

    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    class Particle {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2 + 0.5;
            this.speedX = Math.random() * 0.5 - 0.25;
            this.speedY = Math.random() * 0.5 - 0.25;
            this.baseX = this.x;
            this.baseY = this.y;
        }
        update() {
            // Movimento aleatório lento
            this.x += this.speedX;
            this.y += this.speedY;

            // Reação ao mouse (repulsão)
            let dx = mouse.x - this.x;
            let dy = mouse.y - this.y;
            let distance = Math.sqrt(dx * dx + dy * dy);
            if (distance < mouse.radius) {
                const forceDirectionX = dx / distance;
                const forceDirectionY = dy / distance;
                const maxDistance = mouse.radius;
                const force = (maxDistance - distance) / maxDistance;
                const directionX = forceDirectionX * force * 5;
                const directionY = forceDirectionY * force * 5;
                this.x -= directionX;
                this.y -= directionY;
            } else {
                // Retorno lento à posição base
                if (this.x !== this.baseX) {
                    let dxB = this.x - this.baseX;
                    this.x -= dxB / 20;
                }
                if (this.y !== this.baseY) {
                    let dyB = this.y - this.baseY;
                    this.y -= dyB / 20;
                }
            }

            // Bordas
            if (this.x > canvas.width || this.x < 0) this.speedX *= -1;
            if (this.y > canvas.height || this.y < 0) this.speedY *= -1;
        }
        draw() {
            ctx.fillStyle = 'rgba(79, 195, 247, 0.3)'; // Azul Claro
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.closePath();
            ctx.fill();
        }
    }

    function initParticles() {
        particles = [];
        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
        }
        // Desenha linhas tecnológicas conectando partículas próximas ao mouse
        connectParticles();
        requestAnimationFrame(animateParticles);
    }

    function connectParticles() {
        let opacity = 1;
        for (let a = 0; a < particles.length; a++) {
            for (let b = a; b < particles.length; b++) {
                let dx = particles[a].x - particles[b].x;
                let dy = particles[a].y - particles[b].y;
                let distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < 50) {
                    opacity = 1 - (distance / 50);
                    ctx.strokeStyle = `rgba(0, 217, 255, ${opacity * 0.2})`;
                    ctx.lineWidth = 0.5;
                    ctx.beginPath();
                    ctx.moveTo(particles[a].x, particles[a].y);
                    ctx.lineTo(particles[b].x, particles[b].y);
                    ctx.stroke();
                }
            }
        }
    }

    initParticles();
    animateParticles();

    // --- Sequência de Animação Inicial (Scanner) ---
    const scannerOverlay = document.getElementById('scanner-overlay');
    const statusText = document.getElementById('status-text');
    const mainUI = document.getElementById('main-ui');

    function startSequence() {
        playSound('scan');
        
        setTimeout(() => {
            statusText.textContent = "ESCANEANDO USUÁRIO...";
            statusText.classList.add('text-success');
            playSound('beep');
        }, 1500);

        setTimeout(() => {
            statusText.textContent = "SISTEMA ATIVO. BEM-VINDO.";
            playSound('granted');
        }, 3500);

        setTimeout(() => {
            scannerOverlay.style.opacity = '0';
            scannerOverlay.style.transition = 'opacity 0.5s';
            setTimeout(() => {
                scannerOverlay.classList.add('hidden');
                mainUI.classList.remove('hidden');
                startAiMessages();
            }, 500);
        }, 4500);
    }

    startSequence(); // Inicia ao carregar

    // --- Painel do Assistente IA (Typing Effect) ---
    const aiMessagesContainer = document.getElementById('ai-messages');
    const initialMsgs = [
        "Inicializando Protocolos Stark...",
        "Sistemas de Segurança: ONLINE",
        "Rede Neural: ESTÁVEL",
        "Aguardando Autenticação..."
    ];

    function typeAMessage(text, callback) {
        const p = document.createElement('p');
        p.classList.add('ai-msg');
        aiMessagesContainer.prepend(p); // Adiciona no topo (reverso)
        
        let i = 0;
        function type() {
            if (i < text.length) {
                p.textContent += text.charAt(i);
                i++;
                // playSound('beep'); // Muito barulho se tocar a cada letra
                setTimeout(type, 30); // Velocidade da digitação
            } else if (callback) {
                callback();
            }
        }
        type();
    }

    function startAiMessages() {
        let msgIndex = 0;
        function nextMsg() {
            if (msgIndex < initialMsgs.length) {
                typeAMessage(initialMsgs[msgIndex], () => {
                    msgIndex++;
                    setTimeout(nextMsg, 500); // Pausa entre mensagens
                });
            }
        }
        nextMsg();
    }

    // Adiciona mensagem ao log da IA
    function addAiLog(text, type = '') {
        const p = document.createElement('p');
        p.classList.add('ai-msg');
        if (type) p.classList.add(type);
        p.textContent = text;
        aiMessagesContainer.prepend(p);
        // Limita número de mensagens na tela
        if (aiMessagesContainer.children.length > 5) {
            aiMessagesContainer.removeChild(aiMessagesContainer.lastChild);
        }
    }

    // --- Interações do Formulário ---
    const passwordInput = document.getElementById('password');
    const encryptStatus = document.getElementById('encryption-status');
    const loginForm = document.getElementById('login-form');
    const submitBtn = document.getElementById('submit-btn');
    const authProgress = document.getElementById('auth-progress-container');
    const progressFill = document.getElementById('progress-fill');
    const authMsg = document.getElementById('auth-status-msg');

    // Sons nos inputs
    document.querySelectorAll('input').forEach(input => {
        input.addEventListener('focus', () => {
            playSound('beep');
            input.parentElement.style.cursor = 'text'; // Mudar cursor via JS se quiser, ou via CSS
        });
    });

    // Efeito de Criptografia Ativa
    passwordInput.addEventListener('focus', () => {
        encryptStatus.textContent = "CRIPTOGRAFIA QUANTICA ATIVA";
        encryptStatus.style.opacity = '1';
        addAiLog("Canal de senha seguro.");
    });

    passwordInput.addEventListener('blur', () => {
        encryptStatus.style.opacity = '0';
    });

    // Cursor pointer nos elementos interativos (simulação)
    document.querySelectorAll('input, button, .biometric-sim').forEach(el => {
        el.addEventListener('mouseover', () => el.style.cursor = 'pointer');
        el.addEventListener('mouseout', () => el.style.cursor = 'default');
    });

    // --- Simulação de Autenticação ---
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault(); // Impede recarregar página

        const user = document.getElementById('username').value;

        // Esconde botão, mostra progresso
        submitBtn.classList.add('hidden');
        authProgress.classList.remove('hidden');
        authMsg.textContent = "AUTENTICANDO...";
        authMsg.classList.remove('text-error', 'text-success');
        
        addAiLog(`Iniciando validação para: ${user}`);
        playSound('beep');

        // Simulação de barra de progresso
        let width = 0;
        const interval = setInterval(() => {
            if (width >= 100) {
                clearInterval(interval);
                finalizeAuth(user);
            } else {
                width += Math.random() * 10; // Velocidade variável
                if (width > 100) width = 100;
                progressFill.style.width = width + '%';
            }
        }, 100);
    });

    function finalizeAuth(user) {
        // Simulação: se usuário for "Tony", aceita. Senão, nega aleatoriamente.
        // Como é só front-end, vamos aceitar na maioria das vezes para efeito visual.
        const success = user.toLowerCase() === 'tony' || Math.random() > 0.3;

        if (success) {
            playSound('granted');
            authMsg.textContent = "ACESSO CONCEDIDO. BEM-VINDO, SR.";
            authMsg.classList.add('text-success');
            progressFill.style.backgroundColor = 'var(--success-green)';
            progressFill.style.boxShadow = '0 0 10px var(--success-green)';
            addAiLog("Biometria confirmada.", "text-success");
            addAiLog("Carregando ambiente...", "text-success");
            
            // Aqui redirecionaria em um sistema real
            setTimeout(() => alert('Acesso Simulado com Sucesso! Redirecionando...'), 1000);

        } else {
            playSound('denied');
            authMsg.textContent = "ACESSO NEGADO. CREDENCIAIS INVÁLIDAS.";
            authMsg.classList.add('text-error');
            progressFill.style.backgroundColor = 'var(--error-red)';
            progressFill.style.boxShadow = '0 0 10px var(--error-red)';
            addAiLog("Falha na autenticação.", "text-error");
            addAiLog("Protocolo de segurança acionado.", "text-error");

            // Reseta o formulário após alguns segundos
            setTimeout(() => {
                authProgress.classList.add('hidden');
                submitBtn.classList.remove('hidden');
                progressFill.style.width = '0%';
                progressFill.style.backgroundColor = 'var(--neon-blue)';
                progressFill.style.boxShadow = '0 0 10px var(--neon-blue)';
                document.getElementById('password').value = '';
            }, 3000);
        }
    }
});