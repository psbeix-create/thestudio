/* ==========================================================================
   THE STUDIO - jQuery Interactive Script
   Pure jQuery implementation (No React / No Vue)
   ========================================================================== */

$(function () {
  var $window = $(window);
  var $mobileBtn = $('#mobileMenuBtn');
  var $mobileDrawer = $('#mobileDrawer');
  var $scrollTopBtn = $('#scrollTopBtn');

  /* ------------------------------------------------------------------------
     1. Mobile Navigation Drawer (<= 768px / 480px)
     ------------------------------------------------------------------------ */
  function closeMobileDrawer() {
    if ($mobileDrawer.is(':visible')) {
      $mobileDrawer.stop(true, true).slideUp(200);
      $mobileBtn.attr('aria-expanded', 'false');
      $mobileDrawer.attr('aria-hidden', 'true');
    }
  }

  $mobileBtn.on('click', function () {
    var isOpen = $mobileDrawer.is(':visible');
    $mobileDrawer.stop(true, true).slideToggle(220);
    $mobileBtn.attr('aria-expanded', String(!isOpen));
    $mobileDrawer.attr('aria-hidden', String(isOpen));
  });

  $mobileDrawer.find('a').on('click', function () {
    closeMobileDrawer();
  });

  $window.on('resize', function () {
    if (window.innerWidth > 768) {
      $mobileDrawer.hide();
      $mobileBtn.attr('aria-expanded', 'false');
      $mobileDrawer.attr('aria-hidden', 'true');
    }
  });

  /* ------------------------------------------------------------------------
     2. Smooth Scroll & Scroll-to-Top Button
     ------------------------------------------------------------------------ */
  $('a[href^="#"]').on('click', function (e) {
    var targetId = $(this).attr('href');
    if (targetId && targetId.length > 1) {
      var $target = $(targetId);
      if ($target.length) {
        e.preventDefault();
        var headerOffset = $('.site-header').outerHeight() || 64;
        $('html, body').animate(
          { scrollTop: $target.offset().top - headerOffset },
          380
        );
      }
    }
  });

  $window.on('scroll', function () {
    if ($window.scrollTop() > 360) {
      $scrollTopBtn.fadeIn(180);
    } else {
      $scrollTopBtn.fadeOut(180);
    }
  });

  $scrollTopBtn.on('click', function () {
    $('html, body').animate({ scrollTop: 0 }, 380);
  });

  /* ------------------------------------------------------------------------
     3. Concept Rooms Filter Tabs (index.html)
     ------------------------------------------------------------------------ */
  var $filterBtns = $('.filter-tab-btn');
  var $conceptCards = $('#conceptsGrid .concept-card');

  $filterBtns.on('click', function () {
    var $btn = $(this);
    var filter = $btn.data('filter');

    $filterBtns.removeClass('is-active').attr('aria-selected', 'false');
    $btn.addClass('is-active').attr('aria-selected', 'true');

    if (filter === 'all') {
      $conceptCards.stop(true, true).fadeIn(220);
    } else {
      $conceptCards.each(function () {
        var $card = $(this);
        if ($card.data('category') === filter) {
          $card.stop(true, true).fadeIn(220);
        } else {
          $card.stop(true, true).hide();
        }
      });
    }
  });

  /* ------------------------------------------------------------------------
     4. Responsive Portfolio Carousel (1200px: 3 / 768px: 2 / 480px: 1)
     ------------------------------------------------------------------------ */
  var $carousel = $('#portfolioCarousel');
  if ($carousel.length) {
    var $track = $('#carouselTrack');
    var $slides = $track.find('.portfolio-slide');
    var $prevBtn = $('#carouselPrev');
    var $nextBtn = $('#carouselNext');
    var $dotsWrap = $('#carouselDots');
    var currentIndex = 0;

    function getSlidesPerView() {
      var w = window.innerWidth;
      if (w <= 480) return 1;
      if (w <= 768) return 2;
      return 3;
    }

    function getMaxIndex() {
      return Math.max(0, $slides.length - getSlidesPerView());
    }

    function renderDots() {
      var maxIdx = getMaxIndex();
      $dotsWrap.empty();
      for (var i = 0; i <= maxIdx; i++) {
        var $dot = $('<button type="button" class="carousel-dot"></button>')
          .attr('aria-label', (i + 1) + '번 슬라이드 보기')
          .data('index', i);
        if (i === currentIndex) {
          $dot.addClass('is-active');
        }
        $dotsWrap.append($dot);
      }
    }

    function updateCarousel() {
      var maxIdx = getMaxIndex();
      if (currentIndex > maxIdx) {
        currentIndex = maxIdx;
      }
      if (currentIndex < 0) {
        currentIndex = 0;
      }

      var slideWidth = $slides.first().outerWidth() || 0;
      var gap = 24;
      var offset = currentIndex * (slideWidth + gap);

      $track.css('transform', 'translateX(-' + offset + 'px)');
      $prevBtn.prop('disabled', currentIndex === 0);
      $nextBtn.prop('disabled', currentIndex >= maxIdx);

      renderDots();
    }

    $prevBtn.on('click', function () {
      currentIndex -= 1;
      updateCarousel();
    });

    $nextBtn.on('click', function () {
      currentIndex += 1;
      updateCarousel();
    });

    $dotsWrap.on('click', '.carousel-dot', function () {
      currentIndex = Number($(this).data('index')) || 0;
      updateCarousel();
    });

    // Touch swipe support for mobile/tablet
    var touchStartX = 0;
    $carousel.on('touchstart', function (e) {
      if (e.originalEvent.touches && e.originalEvent.touches.length) {
        touchStartX = e.originalEvent.touches[0].clientX;
      }
    });

    $carousel.on('touchend', function (e) {
      if (e.originalEvent.changedTouches && e.originalEvent.changedTouches.length) {
        var diff = touchStartX - e.originalEvent.changedTouches[0].clientX;
        if (Math.abs(diff) > 40) {
          if (diff > 0) {
            currentIndex += 1;
          } else {
            currentIndex -= 1;
          }
          updateCarousel();
        }
      }
    });

    $window.on('resize', function () {
      updateCarousel();
    });

    updateCarousel();
  }

  /* ------------------------------------------------------------------------
     5. Fullscreen Lightbox Viewer (index.html)
     ------------------------------------------------------------------------ */
  var $lightbox = $('#studioLightbox');
  if ($lightbox.length) {
    var $lbImage = $('#lightboxImage');
    var $lbTitle = $('#lightboxTitle');
    var $lbMeta = $('#lightboxMeta');

    function closeLightbox() {
      $lightbox.removeClass('is-open').attr('aria-hidden', 'true');
      $lbImage.attr('src', '').attr('alt', '');
    }

    $(document).on('click', '.js-lightbox-trigger', function () {
      var $el = $(this);
      var src = $el.data('src');
      var title = $el.data('title') || '';
      var meta = $el.data('meta') || '';

      $lbImage.attr('src', src).attr('alt', title);
      $lbTitle.text(title);
      $lbMeta.text(meta);
      $lightbox.addClass('is-open').attr('aria-hidden', 'false');
      $('#lightboxClose').focus();
    });

    $('#lightboxClose').on('click', closeLightbox);

    $lightbox.on('click', function (e) {
      if ($(e.target).is($lightbox)) {
        closeLightbox();
      }
    });

    $(document).on('keydown', function (e) {
      if (e.key === 'Escape') {
        closeLightbox();
        closeMobileDrawer();
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Studio Reservation Calculator & Validation (reservation.html)
     ------------------------------------------------------------------------ */
  var $reservationForm = $('#reservationForm');
  if ($reservationForm.length) {
    var $roomCards = $('#roomSelectGrid .room-choice-card');
    var $dateInput = $('#bookingDate');
    var $startTime = $('#startTime');
    var $duration = $('#durationHours');
    var $guestCount = $('#guestCount');
    var $addons = $('.js-addon');
    var $errorMsg = $('#formErrorMsg');
    var $successCard = $('#bookingSuccessCard');
    var $successDetails = $('#bookingSuccessDetails');

    function formatWon(amount) {
      return '₩' + Number(amount).toLocaleString('ko-KR');
    }

    function getTomorrowISO() {
      var d = new Date();
      d.setDate(d.getDate() + 1);
      var y = d.getFullYear();
      var m = String(d.getMonth() + 1).padStart(2, '0');
      var day = String(d.getDate()).padStart(2, '0');
      return y + '-' + m + '-' + day;
    }

    function getTodayISO() {
      var d = new Date();
      var y = d.getFullYear();
      var m = String(d.getMonth() + 1).padStart(2, '0');
      var day = String(d.getDate()).padStart(2, '0');
      return y + '-' + m + '-' + day;
    }

    $dateInput.attr('min', getTodayISO());
    if (!$dateInput.val()) {
      $dateInput.val(getTomorrowISO());
    }

    // Pre-select room from URL query string (?room=roomB)
    var urlParams = new URLSearchParams(window.location.search);
    var requestedRoom = urlParams.get('room');
    if (requestedRoom) {
      var $matched = $roomCards.filter('[data-room="' + requestedRoom + '"]');
      if ($matched.length) {
        $roomCards.removeClass('is-selected');
        $matched.addClass('is-selected');
      }
    }

    function calculateQuote() {
      var $selectedRoom = $roomCards.filter('.is-selected').first();
      var roomName = $selectedRoom.data('name') || 'Room A. 내추럴 썬라이트';
      var hourlyPrice = Number($selectedRoom.data('price')) || 60000;
      var hours = Number($duration.val()) || 3;
      var roomCost = hourlyPrice * hours;

      var guestVal = $guestCount.val();
      var guestCost = 0;
      if (guestVal === '7-10') guestCost = 20000;
      if (guestVal === '11+') guestCost = 40000;

      var addonCost = 0;
      var selectedAddonLabels = [];
      $addons.each(function () {
        if ($(this).is(':checked')) {
          addonCost += Number($(this).val()) || 0;
          selectedAddonLabels.push($(this).data('label'));
        }
      });

      var total = roomCost + guestCost + addonCost;
      var dateText = $dateInput.val() || '-';
      var scheduleText = dateText + ' · ' + $startTime.val() + ' (' + hours + '시간)';

      $('#summaryRoomName').text(roomName);
      $('#summarySchedule').text(scheduleText);
      $('#summaryRoomCost').text(formatWon(roomCost));
      $('#summaryGuestCost').text(formatWon(guestCost));
      $('#summaryAddonCost').text(formatWon(addonCost));
      $('#summaryTotalPrice').text(formatWon(total));

      return {
        roomName: roomName,
        date: dateText,
        startTime: $startTime.val(),
        hours: hours,
        guestCount: guestVal,
        addons: selectedAddonLabels,
        total: total
      };
    }

    $roomCards.on('click', function () {
      $roomCards.removeClass('is-selected');
      $(this).addClass('is-selected');
      calculateQuote();
    });

    $dateInput.add($startTime).add($duration).add($guestCount).add($addons).on('change', function () {
      calculateQuote();
    });

    calculateQuote();

    $reservationForm.on('submit', function (e) {
      e.preventDefault();
      $errorMsg.hide().text('');

      var name = $.trim($('#clientName').val());
      var phone = $.trim($('#clientPhone').val());
      var email = $.trim($('#clientEmail').val());
      var bookingDate = $dateInput.val();

      if (!bookingDate || bookingDate < getTodayISO()) {
        $errorMsg.text('오늘 이후의 유효한 촬영 날짜를 선택해 주세요.').fadeIn(160);
        $dateInput.focus();
        return;
      }

      if (name.length < 2) {
        $errorMsg.text('예약자 또는 담당자 성함을 2자 이상 입력해 주세요.').fadeIn(160);
        $('#clientName').focus();
        return;
      }

      var phoneDigits = phone.replace(/[^0-9]/g, '');
      if (phoneDigits.length < 9) {
        $errorMsg.text('연락 가능한 전화번호를 정확히 입력해 주세요.').fadeIn(160);
        $('#clientPhone').focus();
        return;
      }

      var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        $errorMsg.text('올바른 이메일 주소를 입력해 주세요.').fadeIn(160);
        $('#clientEmail').focus();
        return;
      }

      var quote = calculateQuote();
      var bookingCode = 'TS-' + String(Date.now()).slice(-6);
      var addonText = quote.addons.length ? quote.addons.join(', ') : '없음';

      $successDetails.html('');
      $('<p></p>').text('예약번호: ' + bookingCode).appendTo($successDetails);
      $('<p></p>').text('예약자: ' + name + ' (' + phone + ')').appendTo($successDetails);
      $('<p></p>').text('선택 공간: ' + quote.roomName).appendTo($successDetails);
      $('<p></p>').text('일정: ' + quote.date + ' ' + quote.startTime + ' / ' + quote.hours + '시간').appendTo($successDetails);
      $('<p></p>').text('추가 옵션: ' + addonText).appendTo($successDetails);
      $('<p><strong></strong></p>').find('strong').text('총 예상 견적: ' + formatWon(quote.total)).end().appendTo($successDetails);

      $successCard.stop(true, true).fadeIn(240);
      $('html, body').animate(
        { scrollTop: $successCard.offset().top - 100 },
        320
      );
    });

    $('#resetBookingBtn').on('click', function () {
      $reservationForm[0].reset();
      $dateInput.val(getTomorrowISO());
      $roomCards.removeClass('is-selected').first().addClass('is-selected');
      $successCard.fadeOut(180);
      $errorMsg.hide();
      calculateQuote();
    });
  }
});
