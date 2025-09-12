(function() {
    'use strict';
    // ========================================
    // UTILITÁRIOS E HELPERS
    // ========================================
    /**
     * Debounce function para otimizar performance em eventos frequentes
     * @param {Function} func - Função a ser executada
     * @param {number} wait - Tempo de espera em ms
     * @param {boolean} immediate - Executar imediatamente na primeira chamada
     */
    function debounce(func, wait, immediate) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                timeout = null;
                if (!immediate) func(...args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func(...args);
        };
    }
    /**
     * Verifica se um elemento está visível no viewport
     * @param {Element} element - Elemento a ser verificado
     * @returns {boolean}
     */
    function isElementInViewport(element) {
        const rect = element.getBoundingClientRect();
        return (
            rect.top >= 0 &&
            rect.left >= 0 &&
            rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
            rect.right <= (window.innerWidth || document.documentElement.clientWidth)
        );
    }
    // ========================================
    // GERENCIAMENTO DE TEMA (DARK MODE)
    // ========================================
    class ThemeManager {
        constructor() {
            this.theme = this.getStoredTheme() || this.getPreferredTheme();
            this.themeToggle = document.querySelector('.theme-toggle');
            this.init();
        }
        init() {
            // Aplicar tema inicial
            this.applyTheme(this.theme);
            // Event listener para o botão de toggle
            if (this.themeToggle) {
                this.themeToggle.addEventListener('click', () => this.toggleTheme());
                // Keyboard navigation para o botão
                this.themeToggle.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        this.toggleTheme();
                    }
                });
            }
            // Listener para mudanças na preferência do sistema
            const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
            mediaQuery.addListener((e) => {
                if (!this.getStoredTheme()) {
                    this.applyTheme(e.matches ? 'dark' : 'light');
                }
            });
        }
        getPreferredTheme() {
            return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        getStoredTheme() {
            try {
                return localStorage.getItem('theme');
            } catch (e) {
                console.warn('localStorage não disponível:', e);
                return null;
            }
        }
        storeTheme(theme) {
            try {
                localStorage.setItem('theme', theme);
            } catch (e) {
                console.warn('Não foi possível armazenar o tema:', e);
            }
        }
        applyTheme(theme) {
            document.documentElement.setAttribute('data-theme', theme);
            this.theme = theme;
            this.updateToggleIcon(theme);
        }
        updateToggleIcon(theme) {
            if (!this.themeToggle) return;
            const icon = this.themeToggle.querySelector('.theme-toggle__icon i');
            if (icon) {
                // Remover classes existentes e adicionar a nova
                if (theme === 'dark') {
                    icon.classList.remove('fa-moon');
                    icon.classList.add('fa-sun');
                } else {
                    icon.classList.remove('fa-sun');
                    icon.classList.add('fa-moon');
                }
            }
            // Atualizar aria-label para acessibilidade
            const newLabel = theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro';
            this.themeToggle.setAttribute('aria-label', newLabel);
        }
        toggleTheme() {
            const newTheme = this.theme === 'dark' ? 'light' : 'dark';
            this.applyTheme(newTheme);
            this.storeTheme(newTheme);
        }
    }
    // ========================================
    // NAVEGAÇÃO MOBILE (MENU HAMBÚRGUER)
    // ========================================
    class MobileNavigation {
        constructor() {
            this.navToggle = document.querySelector('.nav__toggle');
            this.navMenu = document.querySelector('.nav__menu');
            this.navLinks = document.querySelectorAll('.nav__link');
            this.isOpen = false;
            this.init();
        }
        init() {
            if (!this.navToggle || !this.navMenu) return;
            // Event listeners
            this.navToggle.addEventListener('click', () => this.toggleMenu());
            // Fechar menu ao clicar em links (mobile)
            this.navLinks.forEach(link => {
                link.addEventListener('click', () => {
                    if (this.isOpen) this.closeMenu();
                });
            });
            // Fechar menu com tecla Escape
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && this.isOpen) {
                    this.closeMenu();
                    this.navToggle.focus(); // Retornar foco para o botão
                }
            });
            // Fechar menu ao clicar fora (mobile)
            document.addEventListener('click', (e) => {
                if (this.isOpen && !this.navToggle.contains(e.target) && !this.navMenu.contains(e.target)) {
                    this.closeMenu();
                }
            });
            // Gerenciar foco no menu (acessibilidade)
            this.setupFocusManagement();
        }
        toggleMenu() {
            if (this.isOpen) {
                this.closeMenu();
            } else {
                this.openMenu();
            }
        }
        openMenu() {
            this.isOpen = true;
            this.navMenu.classList.add('show');
            this.navToggle.setAttribute('aria-expanded', 'true');
            // Foco no primeiro item do menu
            const firstLink = this.navMenu.querySelector('.nav__link');
            if (firstLink) {
                setTimeout(() => firstLink.focus(), 100);
            }
        }
        closeMenu() {
            this.isOpen = false;
            this.navMenu.classList.remove('show');
            this.navToggle.setAttribute('aria-expanded', 'false');
        }
        setupFocusManagement() {
            // Trap focus dentro do menu quando aberto em mobile
            this.navMenu.addEventListener('keydown', (e) => {
                if (!this.isOpen) return;
                const focusableElements = this.navMenu.querySelectorAll(
                    'a, button, [tabindex]:not([tabindex="-1"])'
                );
                const firstElement = focusableElements[0];
                const lastElement = focusableElements[focusableElements.length - 1];
                if (e.key === 'Tab') {
                    if (e.shiftKey) {
                        // Shift + Tab
                        if (document.activeElement === firstElement) {
                            e.preventDefault();
                            lastElement.focus();
                        }
                    } else {
                        // Tab
                        if (document.activeElement === lastElement) {
                            e.preventDefault();
                            firstElement.focus();
                        }
                    }
                }
            });
        }
    }
    // ========================================
    // VALIDAÇÃO DE FORMULÁRIO
    // ========================================
    class FormValidator {
        constructor(formSelector) {
            this.form = document.querySelector(formSelector);
            this.fields = [];
            this.init();
        }
        init() {
            if (!this.form) return;
            // Identificar campos obrigatórios
            this.fields = Array.from(this.form.querySelectorAll('[required]'));
            // Event listeners
            this.form.addEventListener('submit', (e) => this.handleSubmit(e));
            // Validação em tempo real (blur) para melhor UX
            this.fields.forEach(field => {
                field.addEventListener('blur', () => this.validateField(field));
                field.addEventListener('input', () => this.clearFieldError(field));
            });
        }
        handleSubmit(e) {
            e.preventDefault();
            let isValid = true;
            const formData = new FormData(this.form);
            // Validar todos os campos
            this.fields.forEach(field => {
                if (!this.validateField(field)) {
                    isValid = false;
                }
            });
            if (isValid) {
                this.submitForm(formData);
            } else {
                // Focar no primeiro campo com erro
                const firstErrorField = this.form.querySelector('.form__input:invalid, .form__textarea:invalid');
                if (firstErrorField) {
                    firstErrorField.focus();
                }
            }
        }
        validateField(field) {
            const value = field.value.trim();
            const fieldName = field.name;
            let isValid = true;
            let errorMessage = '';
            // Limpar erro anterior
            this.clearFieldError(field);
            // Validação de campo obrigatório
            if (field.hasAttribute('required') && !value) {
                errorMessage = `O campo ${this.getFieldLabel(field)} é obrigatório.`;
                isValid = false;
            }
            // Validação de email
            if (field.type === 'email' && value) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(value)) {
                    errorMessage = 'Por favor, insira um email válido.';
                    isValid = false;
                }
            }
            // Validação de comprimento mínimo
            if (fieldName === 'name' && value.length > 0 && value.length < 2) {
                errorMessage = 'O nome deve ter pelo menos 2 caracteres.';
                isValid = false;
            }
            if (fieldName === 'message' && value.length > 0 && value.length < 10) {
                errorMessage = 'A mensagem deve ter pelo menos 10 caracteres.';
                isValid = false;
            }
            // Mostrar erro se houver
            if (!isValid) {
                this.showFieldError(field, errorMessage);
            }
            return isValid;
        }
        getFieldLabel(field) {
            const label = document.querySelector(`label[for="${field.id}"]`);
            return label ? label.textContent.replace('*', '').trim() : field.name;
        }
        showFieldError(field, message) {
            const errorElement = document.querySelector(`#${field.name}-error`);
            if (errorElement) {
                errorElement.textContent = message;
                errorElement.classList.add('show');
            }
            field.setAttribute('aria-invalid', 'true');
        }
        clearFieldError(field) {
            const errorElement = document.querySelector(`#${field.name}-error`);
            if (errorElement) {
                errorElement.textContent = '';
                errorElement.classList.remove('show');
            }
            field.removeAttribute('aria-invalid');
        }
        async submitForm(formData) {
            const submitButton = this.form.querySelector('button[type="submit"]');
            const originalText = submitButton.textContent;
            // Feedback visual durante envio
            submitButton.textContent = 'Enviando...';
            submitButton.disabled = true;
            try {
                // Simular envio (substituir por endpoint real)
                await this.simulateFormSubmission(formData);
                // Sucesso
                this.showSuccessMessage('Mensagem enviada com sucesso! Entraremos em contato em breve.');
                this.form.reset();
            } catch (error) {
                console.error('Erro ao enviar formulário:', error);
                this.showErrorMessage('Erro ao enviar mensagem. Tente novamente mais tarde.');
            } finally {
                // Restaurar botão
                submitButton.textContent = originalText;
                submitButton.disabled = false;
            }
        }
        simulateFormSubmission(formData) {
            return new Promise((resolve, reject) => {
                // Simular delay de rede
                setTimeout(() => {
                    // Simular sucesso (95% das vezes)
                    if (Math.random() > 0.05) {
                        console.log('Dados do formulário:', Object.fromEntries(formData));
                        resolve();
                    } else {
                        reject(new Error('Erro simulado de rede'));
                    }
                }, 1500);
            });
        }
        showSuccessMessage(message) {
            const successElement = document.querySelector('#form-success');
            if (successElement) {
                successElement.textContent = message;
                successElement.classList.add('show');
                // Remover mensagem após 5 segundos
                setTimeout(() => {
                    successElement.classList.remove('show');
                }, 5000);
            }
        }
        showErrorMessage(message) {
            // Criar elemento de erro temporário se não existir
            let errorElement = document.querySelector('#form-error');
            if (!errorElement) {
                errorElement = document.createElement('div');
                errorElement.id = 'form-error';
                errorElement.className = 'form__error';
                errorElement.setAttribute('role', 'alert');
                errorElement.setAttribute('aria-live', 'polite');
                this.form.appendChild(errorElement);
            }
            errorElement.textContent = message;
            errorElement.classList.add('show');
            // Remover mensagem após 5 segundos
            setTimeout(() => {
                errorElement.classList.remove('show');
            }, 5000);
        }
    }
    // ========================================
    // INICIALIZAÇÃO DA APLICAÇÃO
    // ========================================
    class App {
        constructor() {
            this.init();
        }
        init() {
            // Aguardar DOM estar pronto
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => this.initializeComponents());
            } else {
                this.initializeComponents();
            }
        }
        initializeComponents() {
            try {
                // Inicializar componentes principais
                this.themeManager = new ThemeManager();
                this.mobileNav = new MobileNavigation();
                this.formValidator = new FormValidator('.contact__form');
                this.lazyLoader = new LazyImageLoader();
                this.smoothScroll = new SmoothScrollHandler();
                this.scrollAnimations = new ScrollAnimations();
                this.performanceMonitor = new PerformanceMonitor();
                // Configurações adicionais
                this.setupSkipLink();
                this.setupKeyboardNavigation();
                this.setupAccessibilityEnhancements();
                console.log('✅ Stoody Solutions - Aplicação inicializada com sucesso');
            } catch (error) {
                console.error('❌ Erro ao inicializar aplicação:', error);
            }
        }
        setupSkipLink() {
            const skipLink = document.querySelector('.skip-link');
            if (skipLink) {
                skipLink.addEventListener('click', (e) => {
                    e.preventDefault();
                    const target = document.querySelector(skipLink.getAttribute('href'));
                    if (target) {
                        target.focus();
                        target.scrollIntoView();
                    }
                });
            }
        }
        setupKeyboardNavigation() {
            // Melhorar navegação por teclado em cards
            const cards = document.querySelectorAll('.service-card, .feature-card');
            cards.forEach(card => {
                const link = card.querySelector('a');
                if (link) {
                    card.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            link.click();
                        }
                    });
                }
            });
        }
        setupAccessibilityEnhancements() {
            // Anunciar mudanças importantes para screen readers
            const announcer = document.createElement('div');
            announcer.setAttribute('aria-live', 'polite');
            announcer.setAttribute('aria-atomic', 'true');
            announcer.className = 'visually-hidden';
            announcer.id = 'announcer';
            document.body.appendChild(announcer);
            // Melhorar experiência com foco visível
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Tab') {
                    document.body.classList.add('keyboard-navigation');
                }
            });
            document.addEventListener('mousedown', () => {
                document.body.classList.remove('keyboard-navigation');
            });
        }
        // Método público para anunciar mensagens
        announce(message) {
            const announcer = document.getElementById('announcer');
            if (announcer) {
                announcer.textContent = message;
                setTimeout(() => {
                    announcer.textContent = '';
                }, 1000);
            }
        }
    }
    // ========================================
    // INICIALIZAÇÃO
    // ========================================
    // Inicializar aplicação
    const app = new App();
    // Tornar disponível globalmente para debugging
    if (typeof window !== 'undefined') {
        window.StoodyApp = app;
    }
})();

