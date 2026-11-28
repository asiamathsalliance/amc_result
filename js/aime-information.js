document.addEventListener('DOMContentLoaded', function() {
    if (window.emailjs) {
        emailjs.init({ publicKey: "siCnhr_d1sVgXtjyO" });
    }

    /* Score calculator & required-correct table */
    var $ = function(id) { return document.getElementById(id); };

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function upd() {
        var c = +$('c').value || 0;
        var b = +$('b').value || 0;
        $('w').value = 25 - c - b;
    }
    $('c').oninput = upd;
    $('b').oninput = upd;
    upd();

    $('go').onclick = function() {
        var c = +$('c').value;
        var b = +$('b').value;
        var T = +$('t').value;
        var w = 25 - c - b;
        var o = $('out');
        o.replaceChildren();
        if (!(c >= 0 && b >= 0 && w >= 0) || c % 1 || b % 1) {
            o.appendChild(el('span', 'fail', 'Correct + blank can’t exceed 25, and both must be whole numbers.'));
            return;
        }
        var s = 6 * c + 1.5 * b;
        var ok = s >= T;
        o.append('Score: ', el('strong', '', String(s)), ' / 150 with ' + w + ' wrong.');
        o.appendChild(el('br'));
        o.appendChild(el('span', ok ? 'pass' : 'fail',
            ok ? 'Meets the score threshold of ' + T + ' (' + (s - T) + ' above).' : 'Below the threshold of ' + T + ' by ' + (T - s) + ' points.'));
        o.appendChild(el('br'));
        o.appendChild(el('span', 'aime-info-small', 'Score only. Eligibility and invitation come from MAA and your IGL.'));
    };

    var table = $('need');
    var thead = el('thead');
    var headRow = el('tr');
    ['Wrong answers', 'AMC 10 (100)', 'AMC 12 (85)'].forEach(function(label) {
        headRow.appendChild(el('th', '', label));
    });
    thead.appendChild(headRow);
    var tbody = el('tbody');
    for (var w = 0; w <= 6; w++) {
        var a = Math.ceil((100 - 37.5 + 1.5 * w) / 4.5);
        var d = Math.ceil((85 - 37.5 + 1.5 * w) / 4.5);
        var row = el('tr');
        row.appendChild(el('td', '', String(w)));
        row.appendChild(el('td', '', a + ' correct'));
        row.appendChild(el('td', '', d + ' correct'));
        tbody.appendChild(row);
    }
    table.replaceChildren(thead, tbody);

    /* Shared header navigation, AIME dropdown & Contact modal */
    var topBar = document.querySelector('.top-bar');
    var navToggle = $('navToggle');
    var navClose = $('navClose');
    var siteNav = $('siteNav');
    var navOverlay = $('navOverlay');
    var aimeDropdown = $('aimeDropdown');
    var aimeDropdownTrigger = $('aimeDropdownTrigger');
    var aimeDropdownMenu = $('aimeDropdownMenu');

    function closeAimeDropdown() {
        if (!aimeDropdown || !aimeDropdownTrigger) return;
        aimeDropdown.classList.remove('is-open');
        aimeDropdownTrigger.setAttribute('aria-expanded', 'false');
    }

    function openAimeDropdown() {
        if (!aimeDropdown || !aimeDropdownTrigger) return;
        aimeDropdown.classList.add('is-open');
        aimeDropdownTrigger.setAttribute('aria-expanded', 'true');
    }

    function closeMobileNav() {
        if (!siteNav || !navToggle || !navOverlay) return;
        siteNav.classList.remove('is-open');
        navOverlay.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        closeAimeDropdown();
    }

    function openMobileNav() {
        if (!siteNav || !navToggle || !navOverlay) return;
        siteNav.classList.add('is-open');
        navOverlay.classList.add('is-open');
        navToggle.setAttribute('aria-expanded', 'true');
    }

    if (navToggle) {
        navToggle.addEventListener('click', function() {
            if (siteNav && siteNav.classList.contains('is-open')) closeMobileNav();
            else openMobileNav();
        });
    }
    if (navOverlay) navOverlay.addEventListener('click', closeMobileNav);
    if (navClose) navClose.addEventListener('click', closeMobileNav);

    if (aimeDropdown && aimeDropdownTrigger && aimeDropdownMenu) {
        var menuItems = Array.prototype.slice.call(aimeDropdownMenu.querySelectorAll('.nav-dropdown-item'));

        aimeDropdownTrigger.addEventListener('click', function(event) {
            event.preventDefault();
            event.stopPropagation();
            if (aimeDropdown.classList.contains('is-open')) closeAimeDropdown();
            else openAimeDropdown();
        });

        aimeDropdownTrigger.addEventListener('keydown', function(event) {
            if (event.key === 'ArrowDown') {
                event.preventDefault();
                openAimeDropdown();
                if (menuItems[0]) menuItems[0].focus();
            } else if (event.key === 'Escape') {
                closeAimeDropdown();
            }
        });

        aimeDropdownMenu.addEventListener('keydown', function(event) {
            var currentIndex = menuItems.indexOf(document.activeElement);
            if (event.key === 'Escape') {
                event.preventDefault();
                closeAimeDropdown();
                aimeDropdownTrigger.focus();
            } else if (event.key === 'ArrowDown') {
                event.preventDefault();
                var next = menuItems[(currentIndex + 1) % menuItems.length];
                if (next) next.focus();
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                var prev = menuItems[(currentIndex - 1 + menuItems.length) % menuItems.length];
                if (prev) prev.focus();
            }
        });

        document.addEventListener('click', function(event) {
            if (!aimeDropdown.contains(event.target)) {
                closeAimeDropdown();
            }
        });

        aimeDropdown.addEventListener('focusout', function(event) {
            if (!aimeDropdown.contains(event.relatedTarget)) {
                closeAimeDropdown();
            }
        });
    }

    if (topBar) {
        var updateTopBarState = function() {
            topBar.classList.toggle('scrolled', window.scrollY > 4);
        };
        updateTopBarState();
        window.addEventListener('scroll', updateTopBarState, { passive: true });
    }

    /* Enquiry modal */
    var enquiryModal = $('enquiryModal');
    var enquiryForm = $('enquiryForm');
    var closeModalBtn = document.querySelector('#enquiryModal .close-modal');
    var contactTriggers = document.querySelectorAll('.contact-nav');
    var downloadOverlay = $('downloadOverlay');
    var downloadContainer = $('downloadContainer');
    var downloadBar = $('downloadBar');
    var downloadLabel = $('downloadLabel');

    function hideDownloadOverlay() {
        if (downloadOverlay) downloadOverlay.classList.remove('is-open');
        if (downloadContainer) downloadContainer.classList.remove('is-open');
        if (downloadBar) downloadBar.style.width = '0%';
    }

    contactTriggers.forEach(function(trigger) {
        trigger.addEventListener('click', function() {
            if (enquiryModal) enquiryModal.style.display = 'flex';
            closeMobileNav();
        });
    });

    if (closeModalBtn) {
        closeModalBtn.onclick = function() {
            if (enquiryForm) enquiryForm.reset();
            if (enquiryModal) enquiryModal.style.display = 'none';
        };
    }

    window.addEventListener('click', function(event) {
        if (enquiryModal && event.target === enquiryModal) {
            enquiryModal.style.display = 'none';
        }
    });

    if (enquiryForm) {
        enquiryForm.addEventListener('submit', function(event) {
            event.preventDefault();
            if (!enquiryForm.checkValidity()) {
                enquiryForm.reportValidity();
                return;
            }
            var params = {
                name: $('enquiryName').value,
                email: $('enquiryEmail').value,
                category: $('enquiryCategory').value,
                message: $('enquiryMessage').value
            };
            if (downloadOverlay && downloadContainer && downloadBar && downloadLabel) {
                downloadOverlay.classList.add('is-open');
                downloadContainer.classList.add('is-open');
                downloadLabel.textContent = 'Sending...';
                downloadBar.style.width = '60%';
            }
            emailjs.send('service_8pruku7', 'template_hkzn2pc', params)
                .then(function() {
                    if (downloadBar) downloadBar.style.width = '100%';
                    if (downloadLabel) downloadLabel.textContent = 'Sent!';
                    setTimeout(function() {
                        hideDownloadOverlay();
                        if (enquiryModal) enquiryModal.style.display = 'none';
                        enquiryForm.reset();
                    }, 800);
                })
                .catch(function() {
                    hideDownloadOverlay();
                    alert('Failed to send message. Please email us at asiamaths@gmail.com.');
                });
        });
    }
});
