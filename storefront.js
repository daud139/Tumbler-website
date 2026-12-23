
    (function () {
      let selectedPairing = 'Cream Ivory + Matte Black';
      let qty = 1;
      let bagCount = 0;
      let giftBox = false;

      const qtyValueEl = document.getElementById('qty-value');
      const addToBagLabel = document.getElementById('add-to-bag-label');
      const selectedPairingLabel = document.getElementById('selected-pairing-label');
      const bagCountEl = document.getElementById('bag-count');
      const bagOverlay = document.getElementById('bag-overlay');
      const bagEmptyState = document.getElementById('bag-empty-state');
      const bagItemCard = document.getElementById('bag-item-card');
      const bagPairingText = document.getElementById('bag-pairing-text');
      const bagGiftNote = document.getElementById('bag-gift-note');
      const bagQtyNum = document.getElementById('bag-qty-num');
      const bagQtyText = document.getElementById('bag-qty-text');
      const bagSubtotal = document.getElementById('bag-subtotal');
      const checkoutOverlay = document.getElementById('checkout-overlay');
      const checkoutForm = document.getElementById('checkout-form');
      const checkoutName = document.getElementById('checkout-name');
      const checkoutTotal = document.getElementById('checkout-total');
      const checkoutError = document.getElementById('checkout-error');
      const placeOrderBtn = document.getElementById('place-order-btn');
      const orderSuccessOverlay = document.getElementById('order-success-overlay');
      const successName = document.getElementById('success-name');
      const successOrderNumber = document.getElementById('success-order-number');

      function updateBuyBox() {
        const total = qty * 55;
        qtyValueEl.textContent = String(qty);
        addToBagLabel.textContent = 'Add Combo to Bag — $' + total;
      }

      function setVisible(el, visible) {
        if (!el) return;
        el.hidden = !visible;
        if (visible) {
          el.style.removeProperty('display');
        } else {
          el.style.setProperty('display', 'none', 'important');
        }
      }

      function updateBagUI() {
        if (bagCountEl) bagCountEl.textContent = String(bagCount);
        const subtotal = bagCount * 55;
        bagSubtotal.textContent = '$' + subtotal.toFixed(2);
        if (bagCount > 0) {
          setVisible(bagEmptyState, false);
          setVisible(bagItemCard, true);
          bagPairingText.textContent = selectedPairing;
          setVisible(bagGiftNote, giftBox);
          bagQtyNum.textContent = String(bagCount);
          bagQtyText.textContent = '$' + subtotal.toFixed(2);
        } else {
          setVisible(bagEmptyState, true);
          setVisible(bagItemCard, false);
        }
      }

      // Quantity stepper
      document.getElementById('qty-minus').addEventListener('click', function () {
        if (qty > 1) {
          qty -= 1;
          updateBuyBox();
        }
      });
      document.getElementById('qty-plus').addEventListener('click', function () {
        if (qty < 10) {
          qty += 1;
          updateBuyBox();
        }
      });

      // Gift box toggle
      const giftToggle = document.getElementById('gift-box-toggle');
      const giftStatus = document.getElementById('gift-box-status');
      giftToggle.addEventListener('click', function () {
        giftBox = !giftBox;
        giftToggle.setAttribute('aria-checked', String(giftBox));
        if (giftBox) {
          giftToggle.classList.remove('bg-light-surface-container-low', 'text-light-on-surface-variant', 'border-light-outline-variant');
          giftToggle.classList.add('bg-success', 'text-on-success', 'border-success');
          giftStatus.textContent = 'Added';
        } else {
          giftToggle.classList.remove('bg-success', 'text-on-success', 'border-success');
          giftToggle.classList.add('bg-light-surface-container-low', 'text-light-on-surface-variant', 'border-light-outline-variant');
          giftStatus.textContent = 'Add Free';
        }
      });

      // Helper to replay a crisp CSS animation cleanly
      function replayAnim(el, cls) {
        if (!el) return;
        el.classList.remove(cls);
        void el.offsetWidth;
        el.classList.add(cls);
      }

      // Gallery switcher helper
      const galleryViews = ['gallery-duo', 'gallery-cream', 'gallery-black'];
      const galleryThumbs = document.querySelectorAll('.gallery-thumb');
      function switchGallery(targetId) {
        galleryViews.forEach(function (id) {
          const el = document.getElementById(id);
          const show = (id === targetId);
          el.hidden = !show;
          if (show) replayAnim(el, 'is-swap-in');
        });
        galleryThumbs.forEach(function (t) {
          const isMatch = t.getAttribute('data-gallery-target') === targetId;
          t.classList.toggle('border-2', isMatch);
          t.classList.toggle('border-light-primary', isMatch);
          t.classList.toggle('border', !isMatch);
          t.classList.toggle('border-light-outline-variant', !isMatch);
        });
      }

      galleryThumbs.forEach(function (btn) {
        btn.addEventListener('click', function () {
          switchGallery(btn.getAttribute('data-gallery-target'));
        });
      });

      // Gallery slider: desktop arrows and touch swipe on mobile.
      let activeGalleryIndex = 0;
      const galleryFrame = document.getElementById('gallery-duo').parentElement;
      function showGalleryAt(index) {
        activeGalleryIndex = (index + galleryViews.length) % galleryViews.length;
        switchGallery(galleryViews[activeGalleryIndex]);
      }
      const galleryArrowStyle = 'position:absolute;top:50%;transform:translateY(-50%);z-index:5;width:42px;height:42px;border:1px solid rgba(20,22,25,.16);border-radius:50%;background:rgba(255,255,255,.92);color:#141619;font-size:25px;line-height:1;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.12);';
      const galleryPrev = document.createElement('button');
      galleryPrev.type = 'button';
      galleryPrev.className = 'gallery-slide-arrow gallery-slide-prev';
      galleryPrev.setAttribute('aria-label', 'Previous product picture');
      galleryPrev.textContent = '‹';
      galleryPrev.style.cssText = galleryArrowStyle + 'left:12px;';
      const galleryNext = document.createElement('button');
      galleryNext.type = 'button';
      galleryNext.className = 'gallery-slide-arrow gallery-slide-next';
      galleryNext.setAttribute('aria-label', 'Next product picture');
      galleryNext.textContent = '›';
      galleryNext.style.cssText = galleryArrowStyle + 'right:12px;';
      galleryFrame.appendChild(galleryPrev);
      galleryFrame.appendChild(galleryNext);
      galleryPrev.addEventListener('click', function () { showGalleryAt(activeGalleryIndex - 1); });
      galleryNext.addEventListener('click', function () { showGalleryAt(activeGalleryIndex + 1); });
      galleryThumbs.forEach(function (btn, index) {
        btn.addEventListener('click', function () { activeGalleryIndex = index; });
      });
      let galleryTouchStartX = 0;
      let galleryTouchStartY = 0;
      galleryFrame.addEventListener('touchstart', function (event) {
        if (!event.changedTouches || !event.changedTouches.length) return;
        galleryTouchStartX = event.changedTouches[0].clientX;
        galleryTouchStartY = event.changedTouches[0].clientY;
      }, { passive: true });
      galleryFrame.addEventListener('touchend', function (event) {
        if (!event.changedTouches || !event.changedTouches.length) return;
        if (event.target.closest('.product-gallery-main')) return;
        const dx = event.changedTouches[0].clientX - galleryTouchStartX;
        const dy = event.changedTouches[0].clientY - galleryTouchStartY;
        if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
        showGalleryAt(activeGalleryIndex + (dx < 0 ? 1 : -1));
      }, { passive: true });

      const angleGalleryData = {
        cream: [
          { src: './assets/product-angles/stanley-cream-front-studio.webp', label: 'Front studio view' },
          { src: './assets/product-angles/stanley-cream-front-with-box.webp', label: 'Front view with gift box' },
          { src: './assets/product-angles/stanley-cream-lifestyle-held.webp', label: 'Lifestyle — held at desk' },
          { src: './assets/product-angles/stanley-cream-lid-closeup.webp', label: 'Top lid close-up' },
          { src: './assets/product-angles/stanley-cream-three-quarter-lifestyle.webp', label: 'Three-quarter lifestyle view' }
        ],
        black: [
          { src: './assets/product-angles/stanley-black-front-studio.webp', label: 'Front studio view' },
          { src: './assets/product-angles/stanley-black-three-quarter-studio.webp', label: 'Three-quarter studio view' },
          { src: './assets/product-angles/stanley-black-lifestyle-held.webp', label: 'Lifestyle — held in hand' },
          { src: './assets/product-angles/stanley-black-front-lifestyle.webp', label: 'Front lifestyle view' },
          { src: './assets/product-angles/stanley-black-lid-closeup.webp', label: 'Top lid close-up' }
        ]
      };

      const galleryState = { cream: 0, black: 0 };
      function showAngle(color, index) {
        const images = angleGalleryData[color];
        if (!images) return;
        const nextIndex = (index + images.length) % images.length;
        const main = document.getElementById(color + '-gallery-main');
        const caption = document.getElementById(color + '-gallery-caption');
        const counter = main && main.parentElement.querySelector('.product-gallery-counter');
        const colorName = color === 'cream' ? 'Cream Ivory' : 'Matte Black & Copper';
        galleryState[color] = nextIndex;
        main.src = images[nextIndex].src;
        main.alt = colorName + ' tumbler — ' + images[nextIndex].label;
        caption.textContent = colorName + ' — ' + images[nextIndex].label;
        counter.textContent = (nextIndex + 1) + ' / ' + images.length;
        document.querySelectorAll('.angle-thumb[data-gallery-color="' + color + '"]').forEach(function (thumb, thumbIndex) {
          const active = thumbIndex === nextIndex;
          thumb.classList.toggle('is-active', active);
          if (active) thumb.setAttribute('aria-current', 'true');
          else thumb.removeAttribute('aria-current');
        });
        replayAnim(main, 'is-swap-in');
      }

      document.querySelectorAll('.angle-thumb').forEach(function (thumb) {
        thumb.addEventListener('click', function () {
          showAngle(thumb.getAttribute('data-gallery-color'), Number(thumb.getAttribute('data-angle-index')));
        });
      });

      document.querySelectorAll('.product-gallery-main').forEach(function (main) {
        let touchStartX = 0;
        let touchStartY = 0;
        let swiped = false;
        main.addEventListener('pointerdown', function (event) {
          if (event.pointerType !== 'touch') return;
          touchStartX = event.clientX;
          touchStartY = event.clientY;
          swiped = false;
        });
        main.addEventListener('pointerup', function (event) {
          if (event.pointerType !== 'touch') return;
          const deltaX = event.clientX - touchStartX;
          const deltaY = event.clientY - touchStartY;
          if (Math.abs(deltaX) > 45 && Math.abs(deltaX) > Math.abs(deltaY) * 1.25) {
            swiped = true;
            const color = main.getAttribute('data-gallery-color');
            showAngle(color, galleryState[color] + (deltaX < 0 ? 1 : -1));
          }
        });
        main.addEventListener('click', function () {
          if (swiped) {
            swiped = false;
            return;
          }
          openProductZoom(main);
        });
      });

      // Hover magnifier: zooms the exact area under the pointer without opening a modal.
      const zoomLens = document.createElement('div');
      zoomLens.className = 'product-hover-lens';
      zoomLens.setAttribute('aria-hidden', 'true');
      document.body.appendChild(zoomLens);
      let activeZoomImage = null;
      const zoomFactor = 2.4;
      function moveZoomLens(event) {
        if (!activeZoomImage) return;
        const rect = activeZoomImage.getBoundingClientRect();
        const x = Math.max(0, Math.min(rect.width, event.clientX - rect.left));
        const y = Math.max(0, Math.min(rect.height, event.clientY - rect.top));
        zoomLens.style.backgroundImage = 'url("' + (activeZoomImage.currentSrc || activeZoomImage.src) + '")';
        zoomLens.style.backgroundSize = (rect.width * zoomFactor) + 'px ' + (rect.height * zoomFactor) + 'px';
        const lensSize = zoomLens.offsetWidth || 220;
        const lensCenter = lensSize / 2;
        zoomLens.style.backgroundPosition = (-(x * zoomFactor - lensCenter)) + 'px ' + (-(y * zoomFactor - lensCenter)) + 'px';
        const lensX = Math.min(window.innerWidth - lensSize - 12, Math.max(12, event.clientX + 18));
        const lensY = Math.min(window.innerHeight - lensSize - 12, Math.max(12, event.clientY + 18));
        zoomLens.style.left = lensX + 'px';
        zoomLens.style.top = lensY + 'px';
      }
      function hideZoomLens() {
        activeZoomImage = null;
        zoomLens.classList.remove('is-visible');
      }
      document.querySelectorAll('#gallery-duo img, #gallery-cream img, #gallery-black img').forEach(function (img) {
        img.classList.add('product-zoom-trigger');
        let touchStartX = 0;
        let touchStartY = 0;
        img.addEventListener('pointerenter', function (event) {
          if (event.pointerType === 'touch') return;
          activeZoomImage = img;
          zoomLens.classList.add('is-visible');
          moveZoomLens(event);
        });
        img.addEventListener('pointerdown', function (event) {
          if (event.pointerType !== 'touch') return;
          touchStartX = event.clientX;
          touchStartY = event.clientY;
          activeZoomImage = img;
          zoomLens.classList.add('is-visible');
          moveZoomLens(event);
        });
        img.addEventListener('pointermove', function (event) {
          if (event.pointerType === 'touch' && activeZoomImage !== img) return;
          moveZoomLens(event);
        });
        img.addEventListener('pointerup', function (event) {
          if (event.pointerType !== 'touch') return;
          const deltaX = event.clientX - touchStartX;
          const deltaY = event.clientY - touchStartY;
          const didMove = Math.abs(deltaX) > 12 || Math.abs(deltaY) > 12;
          hideZoomLens();
          if (!didMove && !img.classList.contains('product-gallery-main')) {
            openProductZoom(img);
          }
        });
        img.addEventListener('pointercancel', hideZoomLens);
        img.addEventListener('pointerleave', hideZoomLens);
      });
      window.addEventListener('scroll', hideZoomLens, { passive: true });
      window.addEventListener('blur', hideZoomLens);

      const zoomOverlay = document.getElementById('product-zoom-overlay');
      const zoomImage = document.getElementById('product-zoom-image');
      const zoomCaption = document.getElementById('product-zoom-caption');
      function openProductZoom(img) {
        zoomImage.src = img.currentSrc || img.src;
        zoomImage.alt = img.alt;
        zoomCaption.textContent = img.alt;
        setVisible(zoomOverlay, true);
        document.body.style.overflow = 'hidden';
      }
      function closeProductZoom() {
        setVisible(zoomOverlay, false);
        document.body.style.overflow = '';
      }
      document.getElementById('product-zoom-close').addEventListener('click', closeProductZoom);
      zoomOverlay.addEventListener('click', function (event) {
        if (event.target === zoomOverlay) closeProductZoom();
      });
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && !zoomOverlay.hidden) closeProductZoom();
      });

      // Pairing selection
      const pairingOptions = document.querySelectorAll('.pairing-option');
      pairingOptions.forEach(function (card) {
        function selectCard() {
          pairingOptions.forEach(function (c) {
            c.classList.remove('border-2', 'border-light-primary', 'bg-light-surface-container-low');
            c.classList.add('border', 'border-light-outline-variant', 'bg-light-surface-container-lowest');
          });
          card.classList.remove('border', 'border-light-outline-variant', 'bg-light-surface-container-lowest');
          card.classList.add('border-2', 'border-light-primary', 'bg-light-surface-container-low');
          selectedPairing = card.getAttribute('data-pairing');
          selectedPairingLabel.textContent = selectedPairing;
          const gal = card.getAttribute('data-gallery');
          if (gal) switchGallery(gal);
        }
        card.addEventListener('click', selectCard);
        card.addEventListener('keydown', function (e) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            selectCard();
          }
        });
      });

      // Bag interactions
      function openBag() {
        updateBagUI();
        setVisible(bagOverlay, true);
      }

      function closeBag() {
        setVisible(bagOverlay, false);
      }

      function openCheckout() {
        if (bagCount === 0) bagCount = 1;
        updateBagUI();
        closeBag();
        checkoutTotal.textContent = '$' + (bagCount * 55).toFixed(2);
        setVisible(checkoutOverlay, true);
        document.body.style.overflow = 'hidden';
        setTimeout(function () {
          if (checkoutName) checkoutName.focus();
        }, 0);
      }

      function closeCheckout() {
        setVisible(checkoutOverlay, false);
        document.body.style.overflow = '';
      }

      function closeOrderSuccess() {
        setVisible(orderSuccessOverlay, false);
        document.body.style.overflow = '';
      }

      function showCheckoutError(message) {
        checkoutError.textContent = message;
        checkoutError.classList.remove('hidden');
      }

      function clearCheckoutError() {
        checkoutError.textContent = '';
        checkoutError.classList.add('hidden');
      }

      async function saveOrder(order) {
        const config = window.SUPABASE_CONFIG;
        if (!config || !config.url || !config.publishableKey) {
          throw new Error('Supabase configuration is missing.');
        }

        const response = await fetch(config.url + '/rest/v1/orders', {
          method: 'POST',
          headers: {
            apikey: config.publishableKey,
            Authorization: 'Bearer ' + config.publishableKey,
            'Content-Type': 'application/json',
            Prefer: 'return=minimal'
          },
          body: JSON.stringify(order)
        });

        if (!response.ok) {
          let detail = '';
          try {
            const errorBody = await response.json();
            detail = errorBody.message || errorBody.details || errorBody.hint || '';
          } catch (_) {
            detail = '';
          }
          throw new Error(detail || 'Order could not be saved. Please try again.');
        }
      }

      // Ensure drawer starts strictly closed on page load
      closeBag();
      setVisible(bagItemCard, false);
      setVisible(checkoutOverlay, false);
      setVisible(orderSuccessOverlay, false);
      clearCheckoutError();

      const openBagBtn = document.getElementById('open-bag-btn');
      if (openBagBtn) openBagBtn.addEventListener('click', openBag);
      document.getElementById('close-bag-btn').addEventListener('click', closeBag);
      bagOverlay.addEventListener('click', function (e) {
        if (e.target === bagOverlay) closeBag();
      });
      document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape') return;
        if (!orderSuccessOverlay.hidden) closeOrderSuccess();
        else if (!checkoutOverlay.hidden) closeCheckout();
        else if (!bagOverlay.hidden) closeBag();
      });

      document.getElementById('add-to-bag-btn').addEventListener('click', function () {
        bagCount += qty;
        replayAnim(openBagBtn, 'is-popping');
        openBag();
      });

      document.getElementById('express-buy-btn').addEventListener('click', function () {
        if (bagCount === 0) bagCount = qty;
        openCheckout();
      });

      document.getElementById('footer-claim-btn').addEventListener('click', function () {
        bagCount += 1;
        openBag();
      });

      document.getElementById('bag-quick-add').addEventListener('click', function () {
        bagCount = 1;
        updateBagUI();
      });

      document.getElementById('bag-qty-minus').addEventListener('click', function () {
        if (bagCount > 0) {
          bagCount -= 1;
          updateBagUI();
        }
      });

      document.getElementById('bag-qty-plus').addEventListener('click', function () {
        if (bagCount < 10) {
          bagCount += 1;
          updateBagUI();
        }
      });

      document.getElementById('checkout-btn').addEventListener('click', function () {
        if (bagCount === 0) bagCount = 1;
        openCheckout();
      });

      document.getElementById('checkout-close-btn').addEventListener('click', closeCheckout);
      checkoutOverlay.addEventListener('click', function (e) {
        if (e.target === checkoutOverlay) closeCheckout();
      });

      function validateCheckout() {
        const data = new FormData(checkoutForm);
        const values = {
          fullName: String(data.get('fullName') || '').trim(),
          phone: String(data.get('phone') || '').trim(),
          email: String(data.get('email') || '').trim(),
          address: String(data.get('address') || '').trim(),
          city: String(data.get('city') || '').trim(),
          postalCode: String(data.get('postalCode') || '').trim()
        };
        const phoneDigits = values.phone.replace(/[\s().-]/g, '');
        const phoneValid = /^(?:\+92|0092|0)?3[0-9]{9}$/.test(phoneDigits) ||
          /^(?:\+92|0092|0)?[0-9]{2,3}[0-9]{7,8}$/.test(phoneDigits);
        const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email);
        const postalValid = /^[0-9]{5}$/.test(values.postalCode);
        if (values.fullName.length < 3 || !/^[\p{L}\p{M} .'-]+$/u.test(values.fullName))
          return { valid:false, message:'Please enter your full name (at least 3 letters; numbers are not allowed).', field:checkoutForm.elements.fullName };
        if (!phoneValid)
          return { valid:false, message:'Please enter a valid Pakistani phone number, e.g. 03XXXXXXXXX or +923XXXXXXXXX.', field:checkoutForm.elements.phone };
        if (!emailValid)
          return { valid:false, message:'Please enter a valid email address.', field:checkoutForm.elements.email };
        if (values.address.length < 10)
          return { valid:false, message:'Please enter a complete street address (at least 10 characters).', field:checkoutForm.elements.address };
        if (values.city.length < 2)
          return { valid:false, message:'Please enter a valid city name.', field:checkoutForm.elements.city };
        if (!postalValid)
          return { valid:false, message:'Please enter a valid 5-digit Pakistani postal code.', field:checkoutForm.elements.postalCode };
        return { valid:true, values:values };
      }
      checkoutForm.querySelectorAll('input, textarea').forEach(function (field) {
        field.addEventListener('input', function () { field.removeAttribute('aria-invalid'); clearCheckoutError(); });
      });
      checkoutForm.addEventListener('submit', function (e) {
        e.preventDefault();
        clearCheckoutError();
        if (!checkoutForm.checkValidity()) {
          checkoutForm.reportValidity();
          showCheckoutError('Please complete all required fields before placing your order.');
          const invalidField = checkoutForm.querySelector(':invalid');
          if (invalidField) invalidField.focus();
          return;
        }
        const validation = validateCheckout();
        if (!validation.valid) {
          showCheckoutError(validation.message);
          if (validation.field) { validation.field.setAttribute('aria-invalid','true'); validation.field.focus(); }
          return;
        }
        const submittedName = validation.values.fullName;
        const orderReference = 'ST-' + Date.now().toString().slice(-8) + '-' + Math.floor(1000 + Math.random() * 9000);
        const order = {
          order_reference:orderReference, full_name:submittedName, phone:validation.values.phone,
          email:validation.values.email, address:validation.values.address, city:validation.values.city,
          postal_code:validation.values.postalCode,
          delivery_note:String(new FormData(checkoutForm).get('note') || '').trim() || null,
          payment_method:'Cash on Delivery', pairing:selectedPairing, quantity:bagCount,
          gift_box:giftBox, order_total:bagCount*55, status:'new'
        };
        placeOrderBtn.disabled = true;
        placeOrderBtn.textContent = 'Saving Order...';
        saveOrder(order).then(function () {
          successName.textContent = submittedName;
          successOrderNumber.textContent = orderReference;
          setVisible(checkoutOverlay,false);
          setVisible(orderSuccessOverlay,true);
          checkoutForm.reset();
          bagCount=0;
          updateBagUI();
        }).catch(function (error) {
          showCheckoutError(error.message || 'Order could not be saved. Please try again.');
        }).finally(function () {
          placeOrderBtn.disabled=false;
          placeOrderBtn.textContent='Place COD Order';
        });
      });

      document.getElementById('order-success-close').addEventListener('click', closeOrderSuccess);
      orderSuccessOverlay.addEventListener('click', function (e) {
        if (e.target === orderSuccessOverlay) closeOrderSuccess();
      });

      // Anatomy interactive layers
      const anatomyData = {
        lid: {
          badge: 'Layer 01 · Top Assembly',
          title: 'FlowState™ 3-Position Rotating Lid',
          desc: 'A smooth rotating cover gives you three ways to drink: a straw opening designed to resist splashes, a direct sip opening for hot coffee, and a full-cover top to lock in temperature during transit.',
          material: 'BPA-Free Tritan',
          care: 'Top-Rack Safe',
          img: './assets/tumbler-cream.png'
        },
        seal: {
          badge: 'Layer 02 · Splash Protection',
          title: 'Silicone Straw & Splash Seal',
          desc: 'A precision-molded silicone gasket grips the reusable straw so it stays centered and splash-free on bumpy commutes, treadmills, or gravel roads.',
          material: 'Food-Grade Silicone',
          care: 'Removable Ring',
          img: './assets/tumbler-black.png'
        },
        wall: {
          badge: 'Layer 03 · Thermal Core',
          title: 'Double-Wall Vacuum Insulation',
          desc: 'Two layers of 90% recycled 18/8 stainless steel separated by a vacuum chamber eliminate heat transfer and exterior sweat—keeping ice solid for 48 hours.',
          material: '18/8 Recycled Steel',
          care: 'Lifetime Warranty',
          img: './assets/tumbler-cream.png'
        },
        handle: {
          badge: 'Layer 04 · Ergonomics',
          title: 'Comfort-Grip Wide Handle',
          desc: 'Contoured with a soft-touch inner insert so carrying 40 oz of ice water feels balanced and effortless from your car to your desk.',
          material: 'Textured Polymer',
          care: 'Sweat-Free Grip',
          img: './assets/tumbler-black.png'
        },
        base: {
          badge: 'Layer 05 · Universal Fit',
          title: '3.1" Tapered Cupholder Base',
          desc: 'While the upper body holds a massive 40 oz, the lower 4 inches taper cleanly to 3.1 inches to drop straight into standard car and gym cupholders.',
          material: 'Powder-Coated Steel',
          care: 'Chip-Resistant',
          img: './assets/tumbler-cream.png'
        }
      };

      const anatomyBtns = document.querySelectorAll('.anatomy-btn');
      const anatomyImg = document.getElementById('anatomy-img');
      const anatomyBadge = document.getElementById('anatomy-badge');
      const anatomyTitle = document.getElementById('anatomy-title');
      const anatomyDesc = document.getElementById('anatomy-desc');
      const anatomyMaterial = document.getElementById('anatomy-material');
      const anatomyCare = document.getElementById('anatomy-care');

      anatomyBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          const part = anatomyData[btn.getAttribute('data-part')];
          if (!part) return;
          anatomyBtns.forEach(function (b) {
            b.classList.remove('border-2', 'border-light-primary', 'bg-light-surface-container-low');
            b.classList.add('border', 'border-light-outline-variant', 'bg-light-surface-container-lowest');
            const num = b.querySelector('span');
            if (num) {
              num.classList.remove('bg-light-primary', 'text-light-on-primary');
              num.classList.add('bg-light-surface-container', 'text-light-on-surface');
            }
          });
          btn.classList.remove('border', 'border-light-outline-variant', 'bg-light-surface-container-lowest');
          btn.classList.add('border-2', 'border-light-primary', 'bg-light-surface-container-low');
          const activeNum = btn.querySelector('span');
          if (activeNum) {
            activeNum.classList.remove('bg-light-surface-container', 'text-light-on-surface');
            activeNum.classList.add('bg-light-primary', 'text-light-on-primary');
          }

          anatomyBadge.textContent = part.badge;
          anatomyTitle.textContent = part.title;
          anatomyDesc.textContent = part.desc;
          anatomyMaterial.textContent = part.material;
          anatomyCare.textContent = part.care;
          anatomyImg.src = part.img;
          replayAnim(anatomyImg, 'is-swap-in');
          replayAnim(anatomyTitle, 'is-swap-in');
        });
      });

      // Temperature mode toggle
      const tempModes = {
        iced: {
          icon: 'ac_unit',
          title: '48 Hours Solid Ice Retention',
          desc: 'Tested at 72°F ambient room temperature with a full 40 oz load of ice water.',
          badge: '32°F – 38°F'
        },
        cold: {
          icon: 'water_drop',
          title: '11 Hours Chilled Cold Brew',
          desc: 'Zero exterior condensation on your desk, laptop sleeve, or gym bag.',
          badge: '39°F – 46°F'
        },
        hot: {
          icon: 'local_cafe',
          title: '7 Hours Steaming Hot Coffee',
          desc: 'Rotate the FlowState™ lid to the direct sip opening for hot morning brews.',
          badge: '145°F – 165°F'
        }
      };

      const tempModeBtns = document.querySelectorAll('.temp-mode-btn');
      tempModeBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          const data = tempModes[btn.getAttribute('data-temp-mode')];
          if (!data) return;
          tempModeBtns.forEach(function (b) {
            b.classList.remove('bg-light-primary', 'text-light-on-primary');
            b.classList.add('text-light-on-surface-variant');
          });
          btn.classList.remove('text-light-on-surface-variant');
          btn.classList.add('bg-light-primary', 'text-light-on-primary');
          document.getElementById('temp-icon').textContent = data.icon;
          document.getElementById('temp-title').textContent = data.title;
          document.getElementById('temp-desc').textContent = data.desc;
          document.getElementById('temp-badge').textContent = data.badge;
          replayAnim(document.getElementById('temp-title'), 'is-swap-in');
          replayAnim(document.getElementById('temp-badge'), 'is-popping');
        });
      });

      // Spec Tabs
      const specTabs = document.querySelectorAll('.spec-tab');
      const specPanels = document.querySelectorAll('.spec-panel');
      specTabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          const target = tab.getAttribute('aria-controls');
          specTabs.forEach(function (t) {
            t.setAttribute('aria-selected', 'false');
            t.tabIndex = -1;
            t.classList.remove('border-light-primary', 'text-light-primary');
            t.classList.add('border-transparent', 'text-light-on-surface-variant');
          });
          tab.setAttribute('aria-selected', 'true');
          tab.tabIndex = 0;
          tab.classList.remove('border-transparent', 'text-light-on-surface-variant');
          tab.classList.add('border-light-primary', 'text-light-primary');
          specPanels.forEach(function (p) {
            p.hidden = (p.id !== target);
          });
        });
      });

      // Routine Tabs
      const routineTabs = document.querySelectorAll('.routine-tab');
      const routinePanels = document.querySelectorAll('.routine-panel');
      routineTabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          const target = tab.getAttribute('aria-controls');
          routineTabs.forEach(function (t) {
            t.setAttribute('aria-selected', 'false');
            t.tabIndex = -1;
            t.classList.remove('bg-light-surface-container-lowest', 'text-light-primary', 'border-light-outline-variant');
            t.classList.add('text-light-on-surface-variant', 'border-transparent');
          });
          tab.setAttribute('aria-selected', 'true');
          tab.tabIndex = 0;
          tab.classList.remove('text-light-on-surface-variant', 'border-transparent');
          tab.classList.add('bg-light-surface-container-lowest', 'text-light-primary', 'border-light-outline-variant');
          routinePanels.forEach(function (p) {
            p.hidden = (p.id !== target);
          });
        });
      });

      // Review filters & helpful counters
      const reviewBtns = document.querySelectorAll('.review-filter-btn');
      const reviewCards = document.querySelectorAll('.review-card');
      reviewBtns.forEach(function (btn) {
        btn.addEventListener('click', function () {
          const filter = btn.getAttribute('data-review-filter');
          reviewBtns.forEach(function (b) {
            b.classList.remove('bg-light-primary', 'text-light-on-primary');
            b.classList.add('border', 'border-light-outline-variant', 'bg-light-surface-container-lowest', 'text-light-on-surface-variant');
          });
          btn.classList.remove('border', 'border-light-outline-variant', 'bg-light-surface-container-lowest', 'text-light-on-surface-variant');
          btn.classList.add('bg-light-primary', 'text-light-on-primary');
          reviewCards.forEach(function (card) {
            card.hidden = (filter !== 'all' && card.getAttribute('data-review-cat') !== filter);
          });
        });
      });

      document.querySelectorAll('.helpful-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (btn.getAttribute('data-voted') === 'true') return;
          btn.setAttribute('data-voted', 'true');
          const countEl = btn.querySelector('.helpful-count');
          countEl.textContent = String(Number(countEl.textContent) + 1);
          btn.classList.add('border-light-primary', 'text-light-primary');
          replayAnim(btn, 'is-popping');
        });
      });

      // FAQ Expand/Collapse All
      const toggleFaqBtn = document.getElementById('toggle-all-faq');
      const toggleFaqLabel = document.getElementById('toggle-all-faq-label');
      let allFaqOpen = false;
      toggleFaqBtn.addEventListener('click', function () {
        allFaqOpen = !allFaqOpen;
        document.querySelectorAll('.faq-item').forEach(function (d) {
          d.open = allFaqOpen;
        });
        toggleFaqLabel.textContent = allFaqOpen ? 'Collapse All' : 'Expand All';
      });

      // Scroll-reveal animations
      const revealEls = document.querySelectorAll('[data-reveal]');
      if ('IntersectionObserver' in window) {
        revealEls.forEach(function (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.92) {
            el.setAttribute('data-reveal', 'visible');
          } else {
            el.setAttribute('data-reveal', 'pending');
          }
        });
        const observer = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.setAttribute('data-reveal', 'visible');
              observer.unobserve(entry.target);
            }
          });
        }, { threshold: 0.08 });
        revealEls.forEach(function (el) {
          if (el.getAttribute('data-reveal') === 'pending') {
            observer.observe(el);
          }
        });
      }
    })();
  