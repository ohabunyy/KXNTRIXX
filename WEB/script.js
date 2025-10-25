// script.js

// ----------------------------------------------------
// 1. DOM Elementleri ve Sabitler
// ----------------------------------------------------

const DURATION_TYPING = 50; // Harf yazma hızı (ms)
const MSG_DISPLAY_TIME = 3000; // Mesaj kutusunun görünür kalma süresi (ms)

const welcomeMessageEl = document.getElementById('welcome-message');
const messageBox = document.getElementById('message-box');

// Formlar ve Kontroller
const mainContainer = document.getElementById('main-container');
const dashboardContainer = document.getElementById('dashboard-container');
const formSlider = document.getElementById('form-slider');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const showLoginBtn = document.getElementById('show-login-btn');
const showRegisterBtn = document.getElementById('show-register-btn');
const logoutBtn = document.getElementById('logout-btn');

// Input Alanları
const loginUsernameInput = document.getElementById('login-username');
const loginPasswordInput = document.getElementById('login-password');
const regUsernameInput = document.getElementById('reg-username');
const regPasswordInput = document.getElementById('reg-password');
const regConfirmPasswordInput = document.getElementById('reg-confirm-password');
const dashboardGreeting = document.getElementById('dashboard-greeting');

// LocalStorage Anahtarları
const LS_USERS = 'kx_users';
const LS_SESSION = 'kx_session';

let currentUser = null; // Aktif kullanıcı adı

// ----------------------------------------------------
// 2. LocalStorage Yardımcı Fonksiyonları
// ----------------------------------------------------

/** Mevcut kullanıcı listesini döndürür. */
const getUsers = () => {
    try {
        const users = localStorage.getItem(LS_USERS);
        return users ? JSON.parse(users) : [];
    } catch (e) {
        console.error("Kullanıcılar yüklenirken hata:", e);
        return [];
    }
};

/** Kullanıcı listesini kaydeder. */
const saveUsers = (users) => {
    try {
        localStorage.setItem(LS_USERS, JSON.stringify(users));
    } catch (e) {
        console.error("Kullanıcılar kaydedilirken hata:", e);
    }
};

/** Oturum bilgisini alır. */
const getSession = () => {
    try {
        const session = localStorage.getItem(LS_SESSION);
        return session ? JSON.parse(session) : null;
    } catch (e) {
        console.error("Oturum bilgisi yüklenirken hata:", e);
        return null;
    }
};

/** Oturum bilgisini kaydeder. */
const setSession = (username) => {
    try {
        if (username) {
            localStorage.setItem(LS_SESSION, JSON.stringify({ username }));
            currentUser = username;
        } else {
            localStorage.removeItem(LS_SESSION);
            currentUser = null;
        }
    } catch (e) {
        console.error("Oturum bilgisi kaydedilirken hata:", e);
    }
};

// ----------------------------------------------------
// 3. Animasyon ve UI Fonksiyonları
// ----------------------------------------------------

/** Typing (Harf Harf Yazma) Animasyonu */
const startTypingAnimation = (text, element, callback) => {
    let i = 0;
    element.innerHTML = '<span class="typing-cursor"></span>';
    const cursor = element.querySelector('.typing-cursor');

    const type = () => {
        if (i < text.length) {
            element.textContent += text.charAt(i);
            i++;
            // İmleci sona taşı
            if (cursor) {
                 element.appendChild(cursor);
            }
            setTimeout(type, DURATION_TYPING);
        } else if (callback) {
            cursor.classList.remove('typing-cursor');
            callback();
        }
    };
    // Başlangıçta imleç görünür kalacak şekilde
    cursor.classList.add('typing-cursor');
    setTimeout(type, DURATION_TYPING);
};

/** Hata Mesajı Gösterimi */
const showMessage = (text, isError = true) => {
    messageBox.textContent = text;
    messageBox.className = isError ? 'message-box error' : 'message-box success';
    
    // Mesaj kutusu göründükten sonra otomatik kaybolma
    setTimeout(() => {
        messageBox.textContent = '';
        messageBox.className = 'message-box';
    }, MSG_DISPLAY_TIME);
};

/** Form Sallanma Animasyonu */
const shakeForm = (formEl) => {
    formEl.classList.add('shake');
    setTimeout(() => {
        formEl.classList.remove('shake');
    }, 500);
};

/** Ekran Geçişleri (Giriş/Dashboard) */
const showScreen = (screen) => {
    if (screen === 'dashboard') {
        // Dashboard'a geçerken Zoom + Glow animasyonu
        mainContainer.classList.add('zoom-glow-exit');
        setTimeout(() => {
            mainContainer.classList.add('hidden');
            mainContainer.classList.remove('zoom-glow-exit');
            dashboardContainer.classList.remove('hidden');
            dashboardContainer.classList.add('zoom-glow-enter');
            updateDashboard(currentUser);
        }, 500); // Animasyon süresi
    } else {
        // Giriş sayfasına dönerken Çıkış Animasyonu
        dashboardContainer.classList.add('zoom-glow-exit');
        setTimeout(() => {
            dashboardContainer.classList.add('hidden');
            dashboardContainer.classList.remove('zoom-glow-exit');
            mainContainer.classList.remove('hidden');
            mainContainer.classList.add('zoom-glow-enter');
            // Yeni giriş için formları temizle
            loginForm.reset();
            registerForm.reset();
            // Animasyon tamamlandıktan sonra sınıfı kaldır
            setTimeout(() => {
                 mainContainer.classList.remove('zoom-glow-enter');
            }, 700);
        }, 500); 
    }
};

/** Dashboard Güncelleme */
const updateDashboard = (username) => {
    dashboardGreeting.textContent = `Hoş geldin, ${username}!`;
    // Instagram linkini güncelleyelim (gerektiğinde)
    // const instaLink = document.querySelector('.instagram-link');
    // instaLink.href = `https://www.instagram.com/${username}/`; // Örnek olarak kullanıcı adıyla ilişkilendirilebilir
};


// ----------------------------------------------------
// 4. Form İşleme Fonksiyonları
// ----------------------------------------------------

/** Kayıt İşlemi */
const handleRegister = (e) => {
    e.preventDefault();

    const username = regUsernameInput.value.trim();
    const password = regPasswordInput.value;
    const confirmPassword = regConfirmPasswordInput.value;

    const users = getUsers();

    // 1. Alan Kontrolleri
    if (username.length < 3) {
        showMessage('Kullanıcı adı minimum 3 karakter olmalıdır.', true);
        shakeForm(registerForm);
        return;
    }
    if (password.length < 6) {
        showMessage('Şifre minimum 6 karakter olmalıdır.', true);
        shakeForm(registerForm);
        return;
    }
    if (password !== confirmPassword) {
        showMessage('Şifreler birbiriyle eşleşmiyor.', true);
        shakeForm(registerForm);
        return;
    }

    // 2. Kullanıcı Adı Benzersizlik Kontrolü
    if (users.find(u => u.username === username)) {
        showMessage(`Kullanıcı adı '${username}' zaten kullanılıyor.`, true);
        shakeForm(registerForm);
        return;
    }

    // 3. Başarılı Kayıt
    const newUser = { username, password }; // Şifre basitçe saklanıyor (DEMO amaçlı)
    users.push(newUser);
    saveUsers(users);

    showMessage(`Kayıt başarılı! Hoş geldin, ${username}.`, false);
    setSession(username);
    registerForm.reset();
    
    // Otomatik Giriş ve Dashboard'a Yönlendirme
    setTimeout(() => {
        showScreen('dashboard');
    }, 500);
};

//** Giriş İşlemi */
const handleLogin = (e) => {
    e.preventDefault();

    const username = loginUsernameInput.value.trim();
    const password = loginPasswordInput.value;

    const users = getUsers();
    const user = users.find(u => u.username === username && u.password === password);
    const userExists = users.find(u => u.username === username);

    if (user) {
        // Başarılı Giriş
        showMessage(`Giriş başarılı! Tekrar hoş geldin, ${username}.`, false);
        setSession(username);
        loginForm.reset();

        setTimeout(() => {
            showScreen('dashboard');
        }, 500);
    } else if (!userExists) {
        // Kullanıcı yoksa kayıt olunması gerektiğini bildir ve kayıt formuna yönlendir
        showMessage('Lütfen önce kayıt olunuz.', true);
        shakeForm(loginForm);

       formSlider.style.transform = 'translateX(-50%)';
showRegisterBtn.classList.add('active-toggle');
showLoginBtn.classList.remove('active-toggle');

setTimeout(() => {
    regUsernameInput.focus();
}, 500); // CSS geçiş süresiyle uyumlu
    } else {
        // Kullanıcı var ama şifre yanlış
        showMessage('Hatalı kullanıcı adı veya şifre.', true);
        shakeForm(loginForm);
    }
};


/** Çıkış İşlemi */
const handleLogout = () => {
    // Oturumu Kapat
    setSession(null);
    showMessage('Oturum kapatıldı.', false);

    // Giriş Ekranına Animasyonlu Dönüş
    showScreen('login');
};


// ----------------------------------------------------
// 5. Olay Dinleyicileri ve Başlatma
// ----------------------------------------------------

// Form Geçişleri (Kayma Animasyonu)
showLoginBtn.addEventListener('click', () => {
    formSlider.style.transform = 'translateX(0)';
    showLoginBtn.classList.add('active-toggle');
    showRegisterBtn.classList.remove('active-toggle');
    messageBox.textContent = ''; // Mesajı temizle
});

showRegisterBtn.addEventListener('click', () => {
    formSlider.style.transform = 'translateX(-50%)';
    showRegisterBtn.classList.add('active-toggle');
    showLoginBtn.classList.remove('active-toggle');
    messageBox.textContent = ''; // Mesajı temizle
});

// Form Gönderimleri
loginForm.addEventListener('submit', handleLogin);
registerForm.addEventListener('submit', handleRegister);
logoutBtn.addEventListener('click', handleLogout);

// Uygulama Başlatma
const initApp = () => {
    const session = getSession();

    // 1. Başlangıç Typing Animasyonunu Başlat
    const text1 = 'HOŞGELDİNİZ';
    startTypingAnimation(text1, welcomeMessageEl, () => {
        
        // 2. Oturum Kontrolü
        if (session && session.username) {
            currentUser = session.username;
            // Zaten giriş yapmışsa direkt dashboard'a git
            // Animasyon başlangıçta çalışmasın, zaten aktif olduğu varsayılır.
            mainContainer.classList.add('hidden');
            dashboardContainer.classList.remove('hidden');
            updateDashboard(currentUser);
        } else {
            // Giriş yapması gerekiyor, main container görünür
             mainContainer.classList.remove('hidden');
        }
    });
};

document.addEventListener('DOMContentLoaded', initApp);
