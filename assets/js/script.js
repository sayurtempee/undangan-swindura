document.addEventListener("DOMContentLoaded", () => {
  // -------------------------------------------------------------------------
  // 1. COVER REVEAL & BACKGROUND MUSIC PLAYER
  // -------------------------------------------------------------------------
  const musicBtn = document.getElementById("music-btn");
  const musicDisk = document.getElementById("music-disk");
  const musicIcon = document.getElementById("music-icon");
  const bgMusic = document.getElementById("bg-music");
  const invitationCover = document.getElementById("invitation-cover");
  const openInvitationBtn = document.getElementById("open-invitation-btn");

  if (musicBtn && bgMusic) {
    let isPlaying = false;

    const playMusic = () => {
      bgMusic
        .play()
        .then(() => {
          isPlaying = true;
          if (musicDisk) musicDisk.classList.remove("paused");
          // Change to Pause icon
          musicIcon.innerHTML = `
                          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                              <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"></path>
                          </svg>
                      `;
        })
        .catch((err) => {
          console.log(
            "Autoplay blocked by browser. Music will start on user interaction.",
          );
        });
    };

    const pauseMusic = () => {
      bgMusic.pause();
      isPlaying = false;
      if (musicDisk) musicDisk.classList.add("paused");
      // Change to Play icon
      musicIcon.innerHTML = `
                  <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clip-rule="evenodd"></path>
                  </svg>
              `;
    };

    // Toggle music play/pause
    musicBtn.addEventListener("click", () => {
      if (isPlaying) {
        pauseMusic();
      } else {
        playMusic();
      }
    });

    // Buka Undangan Button logic to bypass Autoplay Policies
    if (openInvitationBtn && invitationCover) {
      const urlParams = new URLSearchParams(window.location.search);
      const isDirectOpen = urlParams.get("open") === "true";

      if (isDirectOpen) {
        // Immediately bypass cover
        invitationCover.remove();
        document.body.classList.remove("overflow-hidden");

        // Seamless curtain entry animation
        const entryCurtain = document.getElementById("entry-curtain");
        if (entryCurtain) {
          // Allow a brief moment for browser to render
          requestAnimationFrame(() => {
            setTimeout(() => {
              entryCurtain.style.transform = "translateY(-100vh)";
              setTimeout(() => entryCurtain.remove(), 800);
            }, 50);
          });
        }

        // Set up fallback to trigger autoplay on any user interaction
        const triggerAutoplay = () => {
          if (!isPlaying) {
            playMusic();
          }
          document.removeEventListener("click", triggerAutoplay);
          document.removeEventListener("scroll", triggerAutoplay);
          document.removeEventListener("touchstart", triggerAutoplay);
        };

        document.addEventListener("click", triggerAutoplay);
        document.addEventListener("scroll", triggerAutoplay);
        document.addEventListener("touchstart", triggerAutoplay);
      } else {
        openInvitationBtn.addEventListener("click", () => {
          // Play music immediately upon clicking Buka Undangan (explicit user gesture)
          playMusic();

          // Fade out cover overlay
          invitationCover.style.opacity = "0";
          invitationCover.style.pointerEvents = "none";

          // Enable page scrolling
          document.body.classList.remove("overflow-hidden");

          // Remove cover from DOM after fade out transition (1s)
          setTimeout(() => {
            invitationCover.remove();
          }, 1000);
        });
      }
    } else {
      // Fallback for direct entrance without cover (e.g. index.html)
      const triggerAutoplay = () => {
        if (!isPlaying) {
          playMusic();
        }
        document.removeEventListener("click", triggerAutoplay);
        document.removeEventListener("scroll", triggerAutoplay);
        document.removeEventListener("touchstart", triggerAutoplay);
      };

      document.addEventListener("click", triggerAutoplay);
      document.addEventListener("scroll", triggerAutoplay);
      document.addEventListener("touchstart", triggerAutoplay);
    }
  }

  // -------------------------------------------------------------------------
  // 2. LIVE TICKING COUNTDOWN
  // -------------------------------------------------------------------------
  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");

  if (daysEl && hoursEl && minutesEl && secondsEl) {
    // Countdown target: Sabtu, 23 Mei 2026 pukul 06.30 WIB (GMT+7)
    const targetDate = new Date("2026-05-23T06:30:00+07:00").getTime();

    const updateCountdown = () => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference <= 0) {
        // Event is active or has already passed
        daysEl.textContent = "00";
        hoursEl.textContent = "00";
        minutesEl.textContent = "00";
        secondsEl.textContent = "00";
        clearInterval(countdownInterval);
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor(
        (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
      );
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      // Format numbers to have leading zero if < 10
      daysEl.textContent = String(days).padStart(2, "0");
      hoursEl.textContent = String(hours).padStart(2, "0");
      minutesEl.textContent = String(minutes).padStart(2, "0");
      secondsEl.textContent = String(seconds).padStart(2, "0");
    };

    updateCountdown(); // Run immediately
    const countdownInterval = setInterval(updateCountdown, 1000);
  }

  // -------------------------------------------------------------------------
  // 3. SECURITY MATH PUZZLE (SPAM PROTECTION)
  // -------------------------------------------------------------------------
  const questionTextEl = document.getElementById("security-question-text");
  const expectedInputEl = document.getElementById("security-expected");
  const securityAnswerEl = document.getElementById("security_answer");

  const generateSecurityQuestion = () => {
    if (!questionTextEl || !expectedInputEl) return;
    const num1 = Math.floor(Math.random() * 9) + 1; // 1 to 9
    const num2 = Math.floor(Math.random() * 9) + 1; // 1 to 9
    const sum = num1 + num2;

    questionTextEl.textContent = `${num1} + ${num2}`;
    expectedInputEl.value = sum;
    if (securityAnswerEl) securityAnswerEl.value = ""; // clear input
  };

  generateSecurityQuestion(); // Generate on page load

  // -------------------------------------------------------------------------
  // 4. RSVP FEED AND REAL-TIME LOADER
  // -------------------------------------------------------------------------
  const rsvpFeedEl = document.getElementById("rsvp-feed");
  const rsvpCountEl = document.getElementById("rsvp-count");
  const feedLoadingEl = document.getElementById("feed-loading");
  const feedEmptyEl = document.getElementById("feed-empty");

  // Helper to format date nicely
  const formatTimeAgo = (dateString) => {
    try {
      // Replace hyphens with slashes or space to avoid safari issues
      const formattedString = dateString.replace(/-/g, "/");
      const date = new Date(formattedString);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffMins < 1) return "Baru saja";
      if (diffMins < 60) return `${diffMins} menit yang lalu`;
      if (diffHours < 24) return `${diffHours} jam yang lalu`;
      if (diffDays === 1) return "Kemarin";
      return `${diffDays} hari yang lalu`;
    } catch (e) {
      return dateString;
    }
  };

  // Helper to render card element string
  const createRsvpCard = (rsvp) => {
    const timeText = rsvp.created_at ? formatTimeAgo(rsvp.created_at) : "";

    return `
              <div class="glass-card rounded-2xl p-5 border border-slate-200/60 space-y-3 transition-all duration-300 hover:bg-white/70 animate-fade-in relative overflow-hidden" data-created-at="${rsvp.created_at || ""}">
                  <div class="flex items-center justify-between gap-4">
                      <div class="flex flex-col max-w-[150px] sm:max-w-none truncate">
                          <span class="font-bold text-sm text-sage-600 tracking-wide truncate">${rsvp.nama}</span>
                      </div>
                      <span class="inline-flex items-center px-2 py-0.5 rounded-full border text-[10px] font-semibold tracking-wider bg-sage-50 text-sage-600 border-sage-200/60 shrink-0">
                          <svg class="w-3.5 h-3.5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"></path></svg>
                          Pesan
                      </span>
                  </div>
                  <p class="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal italic">"${rsvp.ucapan}"</p>
                  <div class="flex items-center justify-between text-[10px] text-slate-400 border-t border-slate-200/60 pt-2 font-semibold">
                      <span>Angkatan V</span>
                      <span class="time-ago-text">${timeText}</span>
                  </div>
              </div>
          `;
  };

  const loadRsvps = () => {
    if (!rsvpFeedEl) return;

    fetch("konfirmasi_kehadiran.php")
      .then((res) => res.json())
      .then((res) => {
        if (feedLoadingEl) feedLoadingEl.classList.add("hidden");

        if (res.success && res.data) {
          const rsvps = res.data;

          // Update RSVP counter badge
          if (rsvpCountEl) {
            // Count only 'Hadir' or all? Usually counts total RSVPs or total 'Hadir'. Let's count total RSVPs.
            rsvpCountEl.textContent = rsvps.length;
          }

          if (rsvps.length === 0) {
            if (feedEmptyEl) feedEmptyEl.classList.remove("hidden");
            return;
          }

          if (feedEmptyEl) feedEmptyEl.classList.add("hidden");

          // Clear existing loaded RSVPs except loaders
          const loadedCards = rsvpFeedEl.querySelectorAll(".glass-card");
          loadedCards.forEach((card) => card.remove());

          // Append RSVPs
          rsvps.forEach((rsvp) => {
            rsvpFeedEl.insertAdjacentHTML("beforeend", createRsvpCard(rsvp));
          });
        } else {
          if (feedEmptyEl) feedEmptyEl.classList.remove("hidden");
        }
      })
      .catch((err) => {
        console.error("Failed to load RSVP items:", err);
        if (feedLoadingEl) feedLoadingEl.classList.add("hidden");
        if (feedEmptyEl) feedEmptyEl.classList.remove("hidden");
      });
  };

  loadRsvps(); // Load on startup

  // Update timestamps dynamically every minute
  setInterval(() => {
    document.querySelectorAll(".time-ago-text").forEach((el) => {
      const card = el.closest(".glass-card");
      if (card && card.dataset.createdAt) {
        el.textContent = formatTimeAgo(card.dataset.createdAt);
      }
    });
  }, 60000);

  // -------------------------------------------------------------------------
  // 5. RSVP FORM SUBMISSION (AJAX)
  // -------------------------------------------------------------------------
  const rsvpForm = document.getElementById("rsvp-form");
  const submitBtn = document.getElementById("submit-btn");
  const submitSpinner = document.getElementById("submit-spinner");
  const rsvpToast = document.getElementById("rsvp-toast");

  if (rsvpForm) {
    rsvpForm.addEventListener("submit", (e) => {
      e.preventDefault();

      // Clear alert/toast
      if (rsvpToast) {
        rsvpToast.classList.add("hidden");
        rsvpToast.className =
          "hidden p-4 rounded-2xl text-sm border font-medium";
      }

      const honeypot = document.getElementById("honeypot").value;
      if (honeypot !== "") {
        // Silent block of bot
        console.log("Anti-spam protection block.");
        return;
      }

      const nama = document.getElementById("nama").value.trim();
      const ucapan = document.getElementById("ucapan").value.trim();
      const securityAnswer = document
        .getElementById("security_answer")
        .value.trim();
      const securityExpected =
        document.getElementById("security-expected").value;

      // Basic client-side validation
      if (!nama || !ucapan || !securityAnswer) {
        showToast("Semua kolom wajib diisi.", "error");
        return;
      }

      if (nama.length < 2 || nama.length > 100) {
        showToast("Nama harus antara 2 hingga 100 karakter.", "error");
        return;
      }

      if (ucapan.length < 5 || ucapan.length > 1000) {
        showToast("Ucapan / Doa harus antara 5 hingga 1000 karakter.", "error");
        return;
      }

      if (parseInt(securityAnswer) !== parseInt(securityExpected)) {
        showToast(
          "Jawaban pertanyaan keamanan salah. Coba hitung lagi.",
          "error",
        );
        return;
      }

      // Disable submit button and show spinner
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.classList.add("opacity-75", "cursor-not-allowed");
        const btnText = submitBtn.querySelector("span");
        if (btnText) btnText.textContent = "Memproses...";
      }
      if (submitSpinner) submitSpinner.classList.remove("hidden");

      const payload = {
        nama,
        ucapan,
        security_answer: securityAnswer,
        security_expected: securityExpected,
        website: honeypot, // Honeypot pass along
      };

      fetch("konfirmasi_kehadiran.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })
        .then((res) => res.json())
        .then((res) => {
          // Reset submit button and spinner
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.classList.remove("opacity-75", "cursor-not-allowed");
            const btnText = submitBtn.querySelector("span");
            if (btnText) btnText.textContent = "Kirim Pesan / Saran";
          }
          if (submitSpinner) submitSpinner.classList.add("hidden");

          if (res.success) {
            showToast("Pesan & Saran berhasil terkirim!", "success");

            // Clear inputs
            document.getElementById("nama").value = "";
            document.getElementById("ucapan").value = "";

            // Reload RSVP items feed
            loadRsvps();
          } else {
            showToast(res.message || "Gagal menyimpan konfirmasi.", "error");
          }

          // Refresh anti-spam question
          generateSecurityQuestion();
        })
        .catch((err) => {
          console.error("RSVP Error:", err);

          // Reset submit button and spinner
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.classList.remove("opacity-75", "cursor-not-allowed");
            const btnText = submitBtn.querySelector("span");
            if (btnText) btnText.textContent = "Kirim Pesan / Saran";
          }
          if (submitSpinner) submitSpinner.classList.add("hidden");

          showToast(
            "Terjadi kesalahan pada server. Silakan coba sesaat lagi.",
            "error",
          );
          generateSecurityQuestion();
        });
    });

    // Toast message display helper
    const showToast = (message, type) => {
      if (!rsvpToast) return;
      rsvpToast.classList.remove("hidden");

      if (type === "success") {
        rsvpToast.classList.add(
          "bg-emerald-500/10",
          "text-emerald-400",
          "border-emerald-500/20",
        );
      } else {
        rsvpToast.classList.add(
          "bg-rose-500/10",
          "text-rose-400",
          "border-rose-500/20",
        );
      }

      rsvpToast.textContent = message;

      // Scroll to view toast
      rsvpToast.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
  }

  // -------------------------------------------------------------------------
  // 6. TWINKLING STARS EFFECT (TASYAKURAN VIBE)
  // -------------------------------------------------------------------------
  const starsContainer = document.getElementById("stars-container");
  if (starsContainer) {
    const starCount = 40; // Jumlah bintang
    for (let i = 0; i < starCount; i++) {
      const star = document.createElement("div");
      star.className = "star";

      // Posisi acak di seluruh layar
      star.style.left = `${Math.random() * 100}vw`;
      star.style.top = `${Math.random() * 100}vh`;

      // Ukuran acak (2px hingga 5px)
      const size = Math.random() * 3 + 2;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;

      // Durasi kedap-kedip acak agar terlihat alami
      star.style.animationDuration = `${Math.random() * 3 + 2}s`;
      star.style.animationDelay = `${Math.random() * 5}s`;

      starsContainer.appendChild(star);
    }
  }
});
