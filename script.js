/* ========================================
   食べるエステ LP - JavaScript
   A/Bテスト切り替え・スクロールアニメーション・インタラクション
   ======================================== */

(function () {
  'use strict';

  // ---------- A/Bテスト切り替え ----------
  const abButtons = document.querySelectorAll('.ab-btn');
  const variantsA = document.querySelectorAll('.variant-a');
  const variantsB = document.querySelectorAll('.variant-b');

  function switchVariant(variant) {
    if (variant === 'A') {
      variantsA.forEach(el => el.style.display = '');
      variantsB.forEach(el => el.style.display = 'none');
    } else {
      variantsA.forEach(el => el.style.display = 'none');
      variantsB.forEach(el => el.style.display = '');
    }

    abButtons.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.variant === variant);
    });

    // URLパラメータに反映（履歴は残さない）
    const url = new URL(window.location);
    url.searchParams.set('variant', variant);
    window.history.replaceState({}, '', url);
  }

  abButtons.forEach(btn => {
    btn.addEventListener('click', () => switchVariant(btn.dataset.variant));
  });

  // URLパラメータからバリアント読み込み（本番ではランダム振り分けに変更）
  const urlParams = new URLSearchParams(window.location.search);
  const initialVariant = urlParams.get('variant') || 'A';
  switchVariant(initialVariant);

  // ---------- スクロールアニメーション ----------
  const fadeTargets = document.querySelectorAll(
    '.pain-card, .feature-card, .chewing-card, .benefit-step, ' +
    '.endorsement-card, .review-card, .plan-card, .faq-item, ' +
    '.sol-point, .pf-item, .spec-item, .db-card'
  );

  fadeTargets.forEach(el => el.classList.add('fade-in'));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  fadeTargets.forEach(el => observer.observe(el));

  // ---------- ヘッダースクロール効果 ----------
  const header = document.querySelector('.header');
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const currentScroll = window.scrollY;
    if (currentScroll > 100) {
      header.style.boxShadow = '0 2px 20px rgba(0,0,0,0.08)';
    } else {
      header.style.boxShadow = 'none';
    }
    lastScroll = currentScroll;
  }, { passive: true });

  // ---------- スムーススクロール ----------
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const headerHeight = header.offsetHeight + 36; // A/Bバーの高さ含む
        const top = target.getBoundingClientRect().top + window.scrollY - headerHeight;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // ---------- CTAボタンクリック計測（Analytics用プレースホルダー） ----------
  document.querySelectorAll('.btn-primary, .btn-outline').forEach(btn => {
    btn.addEventListener('click', () => {
      const currentVariant = document.querySelector('.ab-btn.active')?.dataset.variant || 'A';
      const label = btn.textContent.trim();

      // Google Analytics / GTM イベント送信用
      // gtag('event', 'cta_click', {
      //   variant: currentVariant,
      //   button_label: label,
      //   timestamp: new Date().toISOString()
      // });

      console.log(`[AB Test] Variant: ${currentVariant}, CTA clicked: "${label}"`);
    });
  });

  // ---------- FAQアコーディオン（他を閉じる） ----------
  document.querySelectorAll('.faq-item').forEach(item => {
    item.addEventListener('toggle', () => {
      if (item.open) {
        document.querySelectorAll('.faq-item').forEach(other => {
          if (other !== item) other.removeAttribute('open');
        });
      }
    });
  });

  // ---------- カウントアップアニメーション ----------
  const proofNumbers = document.querySelectorAll('.proof-number strong');
  const proofObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const text = el.textContent;
          const num = parseFloat(text.replace(/,/g, ''));

          if (isNaN(num)) return;

          const duration = 1500;
          const startTime = performance.now();
          const isDecimal = text.includes('.');
          const hasComma = text.includes(',');

          function animate(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            let current = num * eased;

            if (isDecimal) {
              el.textContent = current.toFixed(1);
            } else {
              current = Math.floor(current);
              el.textContent = hasComma
                ? current.toLocaleString()
                : current.toString();
            }

            if (progress < 1) {
              requestAnimationFrame(animate);
            } else {
              el.textContent = text;
            }
          }

          requestAnimationFrame(animate);
          proofObserver.unobserve(el);
        }
      });
    },
    { threshold: 0.5 }
  );

  proofNumbers.forEach(el => proofObserver.observe(el));

})();
