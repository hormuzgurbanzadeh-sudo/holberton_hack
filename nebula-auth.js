/* ═══════════════════════════════════════════════════════════════
   FOODSTACK AUTH LIBRARY  –  nebula-auth.js  v4.0
   Spring Boot backend (localhost:8080) + localStorage fallback
   ═══════════════════════════════════════════════════════════════ */

const NebulaAuth = {

  API_BASE   : 'http://localhost:8080',
  USERS_KEY  : 'nebula_users',
  SESSION_KEY: 'nebula_user',

  async _backendAlive() {
    try {
      const r = await fetch(this.API_BASE + '/test', { signal: AbortSignal.timeout(1500) });
      return r.ok;
    } catch { return false; }
  },

  _getUsers()  {
    try { return JSON.parse(localStorage.getItem(this.USERS_KEY) || '[]'); }
    catch { return []; }
  },
  _saveUsers(u){ localStorage.setItem(this.USERS_KEY, JSON.stringify(u)); },

  getSession() {
    try {
      const cached = JSON.parse(localStorage.getItem(this.SESSION_KEY));
      if (!cached) return null;
      const fresh = this._getUsers().find(u => u.email === cached.email);
      return fresh || cached;
    } catch { return null; }
  },

  async register(userData) {
    const alive = await this._backendAlive();
    if (alive) {
      try {
        const res = await fetch(this.API_BASE + '/signup', {
          method:'POST', headers:{'Content-Type':'application/json'},
          body: JSON.stringify(userData)
        });
        const json = await res.json();
        if (json.status === 'ok' || res.ok) {
          this._localRegister(userData);
          return { ok: true };
        }
        return { ok: false, msg: json.message || '❌ Qeydiyyat xətası' };
      } catch(e) { console.warn('Backend register failed, fallback:', e); }
    }
    return this._localRegister(userData);
  },

  _localRegister(userData) {
    const users = this._getUsers();
    if (users.find(u => u.email === userData.email))
      return { ok: false, msg: '❌ Bu e-poçt artıq qeydiyyatdadır' };
    userData.registeredAt = new Date().toISOString();
    users.push(userData);
    this._saveUsers(users);
    return { ok: true };
  },

  async login(email, pass) {
    const alive = await this._backendAlive();
    if (alive) {
      try {
        const res = await fetch(this.API_BASE + '/login', {
          method:'POST', headers:{'Content-Type':'application/json'},
          body: JSON.stringify({ email, pass })
        });
        const json = await res.json();
        if (json.status !== 'error' && res.ok) {
          const user = json.user || json;
          localStorage.setItem(this.SESSION_KEY, JSON.stringify(user));
          const users = this._getUsers();
          const idx = users.findIndex(u => u.email === email);
          if (idx !== -1) users[idx] = { ...users[idx], ...user };
          else users.push(user);
          this._saveUsers(users);
          return { ok: true, role: user.role };
        }
        return { ok: false, msg: '❌ E-poçt və ya şifrə yanlışdır' };
      } catch(e) { console.warn('Backend login failed, fallback:', e); }
    }
    return this._localLogin(email, pass);
  },

  _localLogin(email, pass) {
    const users = this._getUsers();
    const user  = users.find(u => u.email === email && u.pass === pass);
    if (!user) return { ok: false, msg: '❌ E-poçt və ya şifrə yanlışdır' };
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(user));
    return { ok: true, role: user.role };
  },

  updateProfile(field, value) {
    const s = this.getSession();
    if (!s) return { ok: false, msg: '❌ Sessiya tapılmadı' };
    value = (value || '').trim();
    if (field === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
        return { ok: false, msg: '❌ Düzgün e-poçt ünvanı daxil edin' };
      if (this._getUsers().find(u => u.email === value && u.email !== s.email))
        return { ok: false, msg: '❌ Bu e-poçt artıq istifadə olunur' };
    }
    if (field === 'pass' && value.length < 8)
      return { ok: false, msg: '❌ Şifrə ən az 8 simvol olmalıdır' };
    if (field === 'phone') {
      const d = value.replace(/[\s\-\(\)\+]/g,'');
      if (!/^[0-9]{10,13}$/.test(d))
        return { ok: false, msg: '❌ Telefon 10–13 rəqəm olmalıdır' };
    }
    if ((field==='fname'||field==='lname') && value.length < 2)
      return { ok: false, msg: '❌ Ad / soyad ən az 2 simvol olmalıdır' };
    const users = this._getUsers();
    const idx   = users.findIndex(u => u.email === s.email);
    if (idx === -1) return { ok: false, msg: '❌ İstifadəçi tapılmadı' };
    users[idx][field] = value;
    this._saveUsers(users);
    localStorage.setItem(this.SESSION_KEY, JSON.stringify(users[idx]));
    return { ok: true, session: users[idx] };
  },

  logout() {
    localStorage.removeItem(this.SESSION_KEY);
    window.location.replace('login.html');
  },

  roleMap: { user:'main-user.html', courier:'main-courier.html', business:'main-business.html' },

  guardAuth() {
    const s = this.getSession();
    if (s && this.roleMap[s.role]) window.location.replace(this.roleMap[s.role]);
  },

  guardMain(expectedRole) {
    const s = this.getSession();
    if (!s)                      { window.location.replace('login.html'); return null; }
    if (s.role !== expectedRole) { window.location.replace('login.html'); return null; }
    return s;
  },

  populateSidebar(s) {
    if (!s) return;
    const nameEl  = document.getElementById('uName');
    const emailEl = document.getElementById('uEmail');
    if (nameEl) nameEl.textContent = ((s.fname||'')+' '+(s.lname||'')).trim() || s.bname || 'İstifadəçi';
    if (emailEl) emailEl.textContent = s.email || '';
  },

  validateFIN(fin) {
    if (!fin) return { ok:false, msg:'FIN kod daxil edilməyib' };
    const c = fin.trim().toUpperCase().replace(/\s/g,'');
    if (!/^[A-Z]{2}[0-9]{5}$/.test(c)) return { ok:false, msg:'FIN format yanlışdır (AA12345)' };
    return { ok:true, fin:c };
  },

  validateIDPhoto(file) {
    if (!file) return { ok:false, msg:'Foto yüklənməyib' };
    if (!['image/jpeg','image/png','image/webp','application/pdf'].includes(file.type))
      return { ok:false, msg:'Yalnız JPG, PNG, WEBP, PDF qəbul edilir' };
    if (file.size > 5*1024*1024) return { ok:false, msg:'Maks. 5 MB' };
    if (file.size < 10*1024)     return { ok:false, msg:'Min. 10 KB' };
    return { ok:true };
  }
};
