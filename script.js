(() => {
  'use strict';

  const scenes = [...document.querySelectorAll('.scene')];
  const progressBar = document.getElementById('progressBar');
  const signal = document.querySelector('.signal');
  const signalText = document.getElementById('signalText');
  const toast = document.getElementById('toast');
  const app = document.getElementById('app');
  const soundToggle = document.getElementById('soundToggle');
  const boredButton = document.getElementById('boredButton');
  const boredModal = document.getElementById('boredModal');
  const sendSignal = document.getElementById('sendSignal');
  const modalClose = document.getElementById('modalClose');

  const NTFY_TOPIC = 'enes-hatice-zKJsATD1XawjvBQ5dh2u6mx';
  const NTFY_URL = `https://ntfy.sh/${NTFY_TOPIC}`;
  const roomTexts = {
    living: 'Salon kaydı: Hatice koltuğun en rahat yerini sahiplenmiş. Enes buna itiraz etmiş gibi yapıp yanına oturmuş. Film seçimi 47 dakika sürmüş.',
    study: 'Çalışma odası kaydı: Duvarlarda notlar, masada kitaplar. Enes sessiz olmaya çalışıyor; kapıyı üçüncü kez açıp “kahve ister misin?” diye soruyor.',
    kitchen: 'Mutfak kaydı: Kahve makinesi yoğun çalışıyor. Hatice ders anlatırken Enes anlamış gibi başını sallıyor. İki taraf da bu küçük oyundan memnun.',
    nursery: 'Bebiş odası kaydı: İki küçük sarışın evin kontrolünü ele geçirmiş. Anne doktor, baba koruma müdürü; uyku düzeni ise bulunamıyor.',
    bedroom: 'Bizim oda kaydı: Gün ne kadar yorucu olursa olsun, dünya kapının dışında kalıyor. Burada sadece biz, huzur ve biraz bıdı bıdı var.'
  };

  let current = 0;
  let connected = false;
  let soundsEnabled = true;
  let audioContext = null;
  let roomCount = 0;
  let signalSending = false;

  function seedStars() {
    const box = document.getElementById('stars');
    for (let i = 0; i < 75; i += 1) {
      const star = document.createElement('i');
      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.animationDelay = `${Math.random() * 3}s`;
      star.style.animationDuration = `${2 + Math.random() * 3}s`;
      if (Math.random() > .84) star.style.width = star.style.height = '3px';
      box.appendChild(star);
    }
  }

  function showToast(message, duration = 2500) {
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove('show'), duration);
  }

  function getAudioContext() {
    if (!audioContext) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) audioContext = new AudioCtx();
    }
    if (audioContext?.state === 'suspended') audioContext.resume().catch(() => {});
    return audioContext;
  }

  function tone(frequency = 440, duration = .08, type = 'sine', gain = .035) {
    if (!soundsEnabled) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const oscillator = ctx.createOscillator();
    const volume = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    volume.gain.setValueAtTime(gain, ctx.currentTime);
    volume.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + duration);
    oscillator.connect(volume);
    volume.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  }

  function successChord() {
    [392, 523, 659].forEach((note, index) => setTimeout(() => tone(note, .18, 'sine', .045), index * 90));
  }

  function goTo(index) {
    if (index < 0 || index >= scenes.length) return;
    scenes[current].classList.remove('active');
    current = index;
    scenes[current].classList.add('active');
    progressBar.style.width = `${((current + 1) / scenes.length) * 100}%`;
    signalText.textContent = connected ? `GELECEK BAĞLANTISI AKTİF · KAYIT ${String(current).padStart(2, '0')}` : 'GELECEK BAĞLANTISI BEKLENİYOR';
    window.scrollTo({ top: 0, behavior: 'smooth' });
    tone(520 + current * 12, .07, 'triangle', .025);
  }

  function spawnConfetti(count = 55) {
    const holder = document.getElementById('confetti');
    if (!holder) return;
    holder.innerHTML = '';
    const colors = ['#ff7ca6', '#a991ff', '#f2cf7b', '#8ce3be', '#ffffff'];
    for (let i = 0; i < count; i += 1) {
      const bit = document.createElement('i');
      bit.style.left = `${Math.random() * 100}%`;
      bit.style.background = colors[Math.floor(Math.random() * colors.length)];
      bit.style.animationDelay = `${Math.random() * .45}s`;
      bit.style.animationDuration = `${1.25 + Math.random() * 1.2}s`;
      holder.appendChild(bit);
    }
    setTimeout(() => { holder.innerHTML = ''; }, 2900);
  }

  function connectFuture() {
    if (connected) return;
    connected = true;
    getAudioContext();
    const terminal = document.getElementById('terminal');
    const connectBtn = document.getElementById('connectBtn');
    connectBtn.disabled = true;
    const lines = [
      'Alıcı doğrulandı: Hatice ✓',
      'Enes’in gelecek arşivi taranıyor...',
      'Ortak ev koordinatları bulundu ✓',
      'Mutlu aile zaman hattı sabitlendi ✓',
      'Bağlantı kuruldu. Geleceğe hoş geldin, güzel kadın.'
    ];
    let index = 0;
    const update = () => {
      terminal.innerHTML = `<span>${lines[index]}</span>`;
      tone(330 + index * 70, .07, 'square', .018);
      index += 1;
      if (index < lines.length) {
        setTimeout(update, 620);
      } else {
        signal.classList.add('online');
        signalText.textContent = 'GELECEK BAĞLANTISI AKTİF';
        successChord();
        setTimeout(() => goTo(1), 1050);
      }
    };
    update();
  }

  document.getElementById('connectBtn').addEventListener('click', connectFuture);

  document.querySelector('[data-scene="1"] .next').addEventListener('click', (event) => {
    const door = document.getElementById('familyDoor');
    const stage = document.getElementById('familyStage');
    event.currentTarget.disabled = true;
    door.classList.add('open');
    stage.classList.add('show');
    stage.setAttribute('aria-hidden', 'false');
    successChord();
    setTimeout(() => goTo(2), 1900);
  });

  document.querySelector('.wedding-next').addEventListener('click', (event) => {
    event.currentTarget.disabled = true;
    spawnConfetti();
    successChord();
    showToast('Sistem cevabı kaydetti: EVET ♥');
    setTimeout(() => goTo(3), 2100);
  });

  document.getElementById('keyBtn').addEventListener('click', (event) => {
    event.currentTarget.classList.add('claimed');
    event.currentTarget.querySelector('b').textContent = 'EVİMİZİN ANAHTARI';
    showToast('Anahtar Hatice’ye teslim edildi. Yedek anahtar Enes’te; evin asıl yetkilisi belli.');
    successChord();
  });

  document.querySelector('[data-scene="3"] .next').addEventListener('click', () => goTo(4));

  document.querySelectorAll('.room').forEach((room) => {
    room.addEventListener('click', () => {
      if (!room.classList.contains('open')) roomCount += 1;
      room.classList.add('open');
      document.getElementById('roomMessage').textContent = roomTexts[room.dataset.room];
      tone(460 + roomCount * 45, .09, 'triangle', .03);
      if (roomCount >= 5) {
        const next = document.getElementById('houseNext');
        next.disabled = false;
        next.textContent = 'Evimizin tamamını gördüm ♥';
        successChord();
      }
    });
  });

  document.getElementById('houseNext').addEventListener('click', () => goTo(5));
  document.querySelector('[data-scene="5"] .next').addEventListener('click', () => goTo(6));

  document.querySelector('.accept-btn').addEventListener('click', (event) => {
    event.currentTarget.disabled = true;
    document.getElementById('stamp').classList.add('show');
    successChord();
    showToast('Kabul belgesi mühürlendi. Doktor Hanım’ın yolu açık.');
    setTimeout(() => goTo(7), 1800);
  });

  document.getElementById('scanBtn').addEventListener('click', (event) => {
    const scanner = document.querySelector('.scanner');
    const result = document.getElementById('babyResult');
    const cards = document.getElementById('babyCards');
    const next = document.getElementById('babyNext');
    event.currentTarget.disabled = true;
    scanner.classList.add('scanning');
    result.textContent = 'GENLER EŞLEŞTİRİLİYOR...';
    let tick = 0;
    const ticking = setInterval(() => {
      tone(280 + tick * 25, .04, 'square', .012);
      tick += 1;
    }, 180);
    setTimeout(() => {
      clearInterval(ticking);
      scanner.classList.remove('scanning');
      result.textContent = 'SONUÇ: AŞIRI TATLI BİR AİLE';
      cards.classList.add('revealed');
      next.disabled = false;
      successChord();
      showToast('Tahmin tamamlandı: Sarı saç, yeşil göz ve bolca aile mutluluğu.');
    }, 2050);
  });

  document.getElementById('babyNext').addEventListener('click', () => goTo(8));
  document.querySelector('[data-scene="8"] .next').addEventListener('click', () => goTo(9));
  document.querySelector('[data-scene="9"] .next').addEventListener('click', () => goTo(10));

  document.getElementById('digitalFlower').addEventListener('click', () => {
    successChord();
    showToast('Çiçek teslim edildi. Hatice’nin yanında utangaçlık modu aktif.');
  });

  document.getElementById('replayBtn').addEventListener('click', () => {
    document.getElementById('connectBtn').disabled = false;
    connected = false;
    roomCount = 0;
    document.querySelectorAll('.room').forEach((room) => room.classList.remove('open'));
    document.getElementById('houseNext').disabled = true;
    document.getElementById('familyDoor').classList.remove('open');
    document.getElementById('familyStage').classList.remove('show');
    document.querySelector('.wedding-next').disabled = false;
    document.querySelector('.accept-btn').disabled = false;
    document.getElementById('stamp').classList.remove('show');
    document.getElementById('scanBtn').disabled = false;
    document.getElementById('babyNext').disabled = true;
    document.getElementById('babyCards').classList.remove('revealed');
    document.getElementById('babyResult').textContent = 'TARAMA BEKLİYOR';
    document.getElementById('terminal').innerHTML = '<span>Alıcı doğrulanıyor...</span>';
    signal.classList.remove('online');
    goTo(0);
  });

  function openSignalModal() {
    boredModal.classList.add('open');
    boredModal.setAttribute('aria-hidden', 'false');
    tone(620, .08, 'sine', .025);
  }

  function closeSignalModal() {
    boredModal.classList.remove('open');
    boredModal.setAttribute('aria-hidden', 'true');
  }

  boredButton.addEventListener('click', openSignalModal);
  modalClose.addEventListener('click', closeSignalModal);
  boredModal.addEventListener('click', (event) => {
    if (event.target === boredModal) closeSignalModal();
  });

  async function sendBoredNotification() {
    if (signalSending) return;
    const previous = Number(localStorage.getItem('haticeLastSignal') || 0);
    const elapsed = Date.now() - previous;
    if (elapsed < 30000) {
      showToast(`Bildirim zaten gönderildi. Enes’in ışınlanması için ${Math.ceil((30000 - elapsed) / 1000)} saniye bekle.`);
      closeSignalModal();
      return;
    }

    signalSending = true;
    sendSignal.disabled = true;
    sendSignal.textContent = 'Sinyal gönderiliyor...';
    const params = new URLSearchParams({
      title: 'Hatice seni çağırıyor ♥',
      priority: '5',
      tags: 'heart,rotating_light',
      click: window.location.href
    });

    try {
      const response = await fetch(`${NTFY_URL}?${params.toString()}`, {
        method: 'POST',
        body: 'Hatice’nin canı sıkıldı. Gelecekten acil ilgi, sevgi ve bıdı bıdı desteği gerekiyor.'
      });
      if (!response.ok) throw new Error(`Bildirim servisi ${response.status} döndürdü.`);
      localStorage.setItem('haticeLastSignal', String(Date.now()));
      closeSignalModal();
      successChord();
      showToast('Enes’in telefonuna acil ilgi bildirimi gönderildi ♥', 3400);
    } catch (error) {
      console.error(error);
      showToast('Bildirim gönderilemedi. İnternet bağlantısını kontrol edip tekrar dene.', 3400);
    } finally {
      signalSending = false;
      sendSignal.disabled = false;
      sendSignal.textContent = 'Evet, adamımı çağır';
    }
  }

  sendSignal.addEventListener('click', sendBoredNotification);

  soundToggle.addEventListener('click', () => {
    soundsEnabled = !soundsEnabled;
    soundToggle.classList.toggle('muted', !soundsEnabled);
    soundToggle.textContent = soundsEnabled ? '◉' : '○';
    soundToggle.setAttribute('aria-label', soundsEnabled ? 'Ses efektlerini kapat' : 'Ses efektlerini aç');
    if (soundsEnabled) tone(520, .1, 'sine', .03);
    showToast(soundsEnabled ? 'Ses efektleri açıldı.' : 'Ses efektleri kapatıldı.');
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeSignalModal();
  });

  seedStars();
  progressBar.style.width = `${100 / scenes.length}%`;
})();
