document.addEventListener('DOMContentLoaded', function() {
    const categoriesBtn2 = [
        "AMC 8"
    ];

    const categoriesBtn3 = [
        "AIME I",
        "AIME II"
    ];
    const categoriesBtn1 = [
        "AMC 10A",
        "AMC 10B",
        "AMC 12A",
        "AMC 12B",
        "AMC 12B Resit"
    ];

    isAMC8 = false;
    isAIME = false

    if (window.emailjs) {
        emailjs.init({ publicKey: "siCnhr_d1sVgXtjyO" });
    }

    // Set to the Cloudflare Turnstile site key only after the backend verifies `turnstileToken`.
    const TURNSTILE_SITE_KEY = "";
    const RESULT_VIEW_TTL_MS = 5 * 60 * 1000;
    let turnstileWidgetId = null;
    let resultExpiryTimer = null;

    function initTurnstile() {
        const container = document.getElementById('turnstileContainer');
        if (!TURNSTILE_SITE_KEY || !container) return;
        container.hidden = false;
        window.onTurnstileLoad = function() {
            turnstileWidgetId = window.turnstile.render(container, { sitekey: TURNSTILE_SITE_KEY });
        };
        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onTurnstileLoad';
        script.async = true;
        document.head.appendChild(script);
    }

    function getTurnstileToken() {
        if (!TURNSTILE_SITE_KEY || !window.turnstile || turnstileWidgetId === null) return "";
        return window.turnstile.getResponse(turnstileWidgetId) || "";
    }

    function resetTurnstile() {
        if (window.turnstile && turnstileWidgetId !== null) window.turnstile.reset(turnstileWidgetId);
    }

    initTurnstile();

    const PLACEHOLDER_COLOR = '#b8bdd8';
    let tempFirstName, tempLastName, tempFullName, tempCategory, tempYear, tempResult, tempCertificate, tempCertificates;
    function resetTempVariables() {
        tempFirstName = null;
        tempLastName = null;
        tempFullName = null;
        tempCategory = null;
        tempYear = null;
        tempResult = null;
        tempCertificate = null;
        tempCertificates = [];
    }

    function clearLookupForm() {
        ['firstNameInput', 'lastNameInput', 'dobInput', 'emailInput', 'schoolSelect'].forEach((id) => {
            const field = document.getElementById(id);
            if (field) field.value = '';
        });
    }

    function openModal(modal) {
        if (!modal) return;
        modal.style.display = 'flex';
        modal.classList.remove('is-open');
        void modal.offsetWidth;
        requestAnimationFrame(() => {
            modal.classList.add('is-open');
        });
    }

    function closeModal(modal) {
        if (!modal) return;
        modal.classList.remove('is-open');
        const finish = () => {
            modal.style.display = 'none';
            modal.removeEventListener('transitionend', onEnd);
        };
        const onEnd = (event) => {
            if (event.target === modal && event.propertyName === 'opacity') finish();
        };
        modal.addEventListener('transitionend', onEnd);
        setTimeout(finish, 400);
    }

    function resetCategorySelectColor() {
        const select = document.getElementById('categorySelect');
        if (select) select.style.color = PLACEHOLDER_COLOR;
    }

    function resetYearSelectColor() {
        const select = document.getElementById('yearSelect');
        if (select) select.style.color = PLACEHOLDER_COLOR;
    }

    function closeResultView() {
        clearTimeout(resultExpiryTimer);
        closeModal(document.getElementById('resultBox'));
        ['resultName', 'resultMessage', 'resultText', 'resultCongratulation'].forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.textContent = '';
        });
        resetTempVariables();
    }

    const loadingOverlay2 = document.getElementById('loadingOverlay2');
    const categorySelect = document.getElementById('categorySelect');
    const yearSelect = document.getElementById('yearSelect');

    function setCategories(categories) {
        categorySelect.innerHTML = `
            <option value="" disabled selected hidden>Select your category</option>
        `;

        categories.forEach(cat => {
            const option = document.createElement("option");
            option.value = cat;
            option.textContent = cat;
            categorySelect.appendChild(option);
        });
        resetCategorySelectColor();
    }

    function setYears(years) {
        if (!yearSelect) return;
        yearSelect.innerHTML = `
            <option value="" disabled selected hidden>Select your year</option>
        `;
        years.forEach((year) => {
            const option = document.createElement("option");
            option.value = String(year);
            option.textContent = String(year);
            yearSelect.appendChild(option);
        });
        if (years.length === 1) {
            yearSelect.value = String(years[0]);
            yearSelect.style.color = '#111111';
        } else {
            resetYearSelectColor();
        }
    }

    const viewResult = document.getElementById('button1'); // View Result
    const downloadCert = document.getElementById('button2'); // download cert.

    const downloadContainer = document.getElementById('downloadContainer');
    const downloadOverlay = document.getElementById('downloadOverlay');
    const progressBar = document.getElementById('downloadBar');

    function showDownloadOverlay() {
        if (!downloadOverlay || !downloadContainer) return;
        downloadOverlay.style.display = 'flex';
        downloadContainer.style.display = 'flex';
        downloadOverlay.classList.remove('is-open');
        void downloadOverlay.offsetWidth;
        requestAnimationFrame(() => {
            downloadOverlay.classList.add('is-open');
        });
    }

    function hideDownloadOverlay() {
        if (!downloadOverlay || !downloadContainer) return;
        downloadOverlay.classList.remove('is-open');
        const finish = () => {
            downloadOverlay.style.display = 'none';
            downloadContainer.style.display = 'none';
            downloadOverlay.removeEventListener('transitionend', onEnd);
        };
        const onEnd = (event) => {
            if (event.target === downloadOverlay && event.propertyName === 'opacity') finish();
        };
        downloadOverlay.addEventListener('transitionend', onEnd);
        setTimeout(finish, 400);
        if (progressBar) progressBar.style.width = '0%';
        const message = document.getElementById('downloadLabel');
        if (message) message.textContent = '';
    }

    hideDownloadOverlay();

    /*get result modal box elements*/
    const emailBox = document.getElementById('emailBox');
    const closeBox = document.getElementById('closeBox');
    const submitEmail = document.getElementById('submitEmail');

    /*error box*/
    const errorBox = document.getElementById('errorModal');
    const closeErrorBox = document.getElementById('closeError');
    const errorText = document.getElementById('errorText');

    categorySelect.addEventListener('change', function() {
        this.style.color = this.value ? '#111111' : PLACEHOLDER_COLOR;
    });
    resetCategorySelectColor();

    if (yearSelect) {
        yearSelect.addEventListener('change', function() {
            this.style.color = this.value ? '#111111' : PLACEHOLDER_COLOR;
        });
        resetYearSelectColor();
    }

    const dobInput = document.getElementById('dobInput');
    if (dobInput) {
        dobInput.addEventListener('keydown', (event) => event.preventDefault());
    }

    // Only allow Google Drive certificate links; anything else (e.g. javascript:) is rejected.
    function getDirectDriveLink(shareLink) {
        if (typeof shareLink !== 'string') return null;
        let url;
        try {
            url = new URL(shareLink);
        } catch (err) {
            return null;
        }
        if (url.protocol !== 'https:' || url.hostname !== 'drive.google.com') return null;
        const match = url.pathname.match(/\/d\/([A-Za-z0-9_-]+)/);
        const fileId = match ? match[1] : url.searchParams.get('id');
        if (!fileId || !/^[A-Za-z0-9_-]+$/.test(fileId)) return null;
        return `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}`;
    }


    const headerMessage = document.getElementById('headerMessage');
    // VIEW RESULT BUTTON
    viewResult.addEventListener('click', function() {
        isAMC8 = false;
        isAIME = false;
        const headerMessage = document.getElementById('headerMessage');
        setCategories(categoriesBtn1);
        setYears([2026, 2025]);
        headerMessage.textContent = "Check Your Result!";
        openModal(emailBox);
    });

    const viewResult8 = document.getElementById('amc8-button1'); // View Result AMC 8
    viewResult8.addEventListener('click', function() {
        setCategories(categoriesBtn2);
        setYears([2026]);
        isAMC8 = true;
        isAIME = false;
        headerMessage.textContent = "Check Your Result!";
        openModal(emailBox);
    });

    const viewResultAIME = document.getElementById('aime-button1'); // View Result AIME
    viewResultAIME.addEventListener('click', function() {
        setCategories(categoriesBtn3);
        setYears([2026]);
        isAIME = true;
        isAMC8 = false;
        headerMessage.textContent = "Check Your Result!";
        openModal(emailBox);
    });

    const downloadCert8 = document.getElementById('amc8-button2'); // download cert. AMC 8
    downloadCert8.addEventListener('click', function() {
        setCategories(categoriesBtn2);
        setYears([2026]);
        isAMC8 = true;
        isAIME = false;
        const headerMessage = document.getElementById('headerMessage');
        headerMessage.textContent = "Download Your Certificate!";
        openModal(emailBox);
    });

    const downloadCertAIME = document.getElementById('aime-button2'); // download cert. AIME
    downloadCertAIME.addEventListener('click', function() {
        setCategories(categoriesBtn3);
        setYears([2026]);
        isAIME = true;
        isAMC8 = false;
        const headerMessage = document.getElementById('headerMessage');
        headerMessage.textContent = "Download Your Certificate!";
        openModal(emailBox);
    });

    // CLOSE MODAL BUTTON FOR RESULT/CERTIFICATE
    function closeEmailModal() {
        closeModal(emailBox);
        document.getElementById("categorySelect").selectedIndex = 0;
        resetCategorySelectColor();
        if (yearSelect) {
            yearSelect.selectedIndex = 0;
            resetYearSelectColor();
        }
    }
    closeBox.addEventListener('click', closeEmailModal);
    const closeEmailModalBtn = document.getElementById('closeEmailModal');
    if (closeEmailModalBtn) {
        closeEmailModalBtn.addEventListener('click', closeEmailModal);
    }

    // DOWNLOAD CERTIFICATE BUTTON
    downloadCert.addEventListener('click', function() {
        isAMC8 = false;
        isAIME = false;
        setCategories(categoriesBtn1);
        setYears([2026, 2025]);
        const headerMessage = document.getElementById('headerMessage');
        headerMessage.textContent = "Download Your Certificate!";
        openModal(emailBox);
    });

    // SPINNER FUNCTIONS / ANIMATIONS. DONT TOUCH!
    function showSpinner() {
        loadingOverlay2.style.display = 'flex';
        const spinner = loadingOverlay2.querySelector('.spinner');
        spinner.style.display = 'flex';
        loadingOverlay2.classList.remove('active');
        void loadingOverlay2.offsetWidth;
        requestAnimationFrame(() => {
            loadingOverlay2.classList.add('active'); // smooth fade in
        });
    }
    function hideSpinnerKeepBackground() {
        const spinner = loadingOverlay2.querySelector('.spinner');
        spinner.style.display = 'none';
    }
    function resetSpinner() {
        loadingOverlay2.classList.remove('active');
        const spinner = loadingOverlay2.querySelector('.spinner');
        if (spinner) {
            spinner.style.display = 'none';
        }
        const finish = () => {
            loadingOverlay2.style.display = 'none';
            loadingOverlay2.removeEventListener('transitionend', onEnd);
        };
        const onEnd = (event) => {
            if (event.target === loadingOverlay2 && event.propertyName === 'opacity') finish();
        };
        if (loadingOverlay2.style.display === 'flex') {
            loadingOverlay2.addEventListener('transitionend', onEnd);
            setTimeout(finish, 400);
        } else {
            finish();
        }
        void loadingOverlay2.offsetWidth;
    }


    function fetchWithTimeout(url, options = {}, timeout = 6000) {
        return Promise.race([
            fetch(url, options),
            new Promise((_, reject) =>
                setTimeout(() => reject(new Error("timeout")), timeout)
            )
        ]);
    }

    const BACKEND_BASE_URL = "https://competition-backend-1-zd68.onrender.com";

    function keepBackendAwake() {
        setInterval(() => {
            fetch(`${BACKEND_BASE_URL}/health`)
            .then(res => {
                if (res.ok) console.log("✅ Backend ping successful");
                else console.warn("⚠️ Backend ping returned error:", res.status);
            })
            .catch(err => console.error("⚠️ Ping failed:", err));
        }, 5 * 60 * 1000); // 10 minutes
    }

        // Call it once when page loads
    keepBackendAwake();

    // FETCH STUDENT INFO FROM BACKEND RENDER
    async function updateStudentInfo(firstName, lastName, dob, email, category, year) {
        const data = {
            firstName,
            lastName,
            dob,
            email,
            category,
            year: Number(year),
            turnstileToken: getTurnstileToken()
        };
        try {
            const response = await fetchWithTimeout(
                `${BACKEND_BASE_URL}/check-result`,
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    credentials: "omit",
                    cache: "no-store",
                    referrerPolicy: "no-referrer",
                    body: JSON.stringify(data)
                },
                6000 // timeout after 6 seconds
            );
            const result = await response.json();

            if (result.success && result.student) {
                const student = result.student;
                tempFirstName    = student.firstName || "";
                tempLastName     = student.lastName || "";
                tempFullName     = student.fullName || "";
                tempCategory     = student.category;
                tempYear         = student.year || Number(year) || null;
                tempResult       = student.result;
                tempCertificates = Array.isArray(student.certificates)
                    ? student.certificates.filter((link) => typeof link === "string" && link.trim())
                    : [];
                if (!tempCertificates.length && student.certificate) {
                    tempCertificates = [student.certificate];
                }
                tempCertificate = tempCertificates[0] || "";
            } else {
                resetTempVariables();
                return null;
            }
        } catch (err) {
            errorText.textContent = "Server not responding. Please try again.";
            return null;
        } finally {
            resetTurnstile();
        }
    }



    /* CHECK RESULT / DOWNLOAD CERTIFICATE SUBMIT BUTTON */
    submitEmail.addEventListener('click', function() {
        /* VIEW RESULT */
        if(headerMessage.textContent === "Check Your Result!") {
            const firstName = capitalize(document.getElementById('firstNameInput').value.trim());
            const lastName = capitalize(document.getElementById('lastNameInput').value.trim());
            const dob = document.getElementById('dobInput').value;
            const email = document.getElementById('emailInput').value.trim();
            const categorySelect = document.getElementById('categorySelect');
            const selectedCategory = categorySelect.value;
            const selectedYear = yearSelect ? yearSelect.value : "";
                    if (!firstName) {
                showSpinner();
                setTimeout(() => {
                    hideSpinnerKeepBackground();
                    resetSpinner();
                    openModal(errorBox);
                    errorText.textContent = "Please enter your given first name.";
                }, 2000);
                closeErrorBox.addEventListener('click', function() {
                    closeModal(errorBox);
                    resetSpinner();
                });
                return;
            }
            if (!lastName) {
                showSpinner();
                setTimeout(() => {
                    hideSpinnerKeepBackground();
                    resetSpinner();
                    openModal(errorBox);
                    errorText.textContent = "Please enter your given last name.";
                }, 2000);
                closeErrorBox.addEventListener('click', function() {
                    closeModal(errorBox);
                    resetSpinner();
                });
                return;
            }
            if (!dob) {
                showSpinner();
                setTimeout(() => {
                    hideSpinnerKeepBackground();
                    resetSpinner();
                    openModal(errorBox);
                    errorText.textContent = "Please enter your date of birth.";
                }, 2000);
                closeErrorBox.addEventListener('click', function() {
                    closeModal(errorBox);
                    resetSpinner();
                });
                return;
            }
            if (!selectedYear) {
                showSpinner();
                setTimeout(() => {
                    hideSpinnerKeepBackground();
                    resetSpinner();
                    openModal(errorBox);
                    errorText.textContent = "Please select a year.";
                }, 2000);
                closeErrorBox.addEventListener('click', function() {
                    closeModal(errorBox);
                    resetSpinner();
                });
                return;
            }
            if(!selectedCategory) {
                showSpinner();
                setTimeout(() => {
                    hideSpinnerKeepBackground();
                    resetSpinner();
                    openModal(errorBox);
                    errorText.textContent = "Please select a category.";
                }, 2000);
                closeErrorBox.addEventListener('click', function() {
                    closeModal(errorBox);
                    resetSpinner();
                });
                return;
            }
            
            async function showResult() {
                try {
                    resetTempVariables();
                    resetSpinner();
                    showSpinner();

                    await updateStudentInfo(firstName, lastName, dob, email, selectedCategory, selectedYear);


                    if (errorText.textContent === "Server not responding. Please try again.") {
                        showSpinner();
                        setTimeout(() => {
                            hideSpinnerKeepBackground();
                            resetSpinner();
                            openModal(errorBox);
                            errorText.textContent = "Server not responding. Please refresh the page.";
                        }, 2000);
                        closeErrorBox.addEventListener('click', function() {
                            closeModal(errorBox);
                        });
                    } else if (tempCategory === null) {
                        showSpinner();
                        setTimeout(() => {
                            hideSpinnerKeepBackground();
                            resetSpinner();
                            openModal(errorBox);
                            errorText.textContent = "Contestant not found, or the result has not been released yet.";
                        }, 2000);
                        closeErrorBox.addEventListener('click', function() {
                            closeModal(errorBox);
                        });
                        return;
                    } else {
                        setTimeout(() => {
                            hideSpinnerKeepBackground();
                            resetSpinner();
                            closeModal(emailBox);

                            showResultModal(tempFirstName, tempLastName, tempResult, tempCategory, tempYear, isAMC8, isAIME);

                            categorySelect.selectedIndex = 0;
                            resetCategorySelectColor();
                            if (yearSelect) {
                                yearSelect.selectedIndex = 0;
                                resetYearSelectColor();
                            }
                            clearLookupForm();
                            clearTimeout(resultExpiryTimer);
                            resultExpiryTimer = setTimeout(closeResultView, RESULT_VIEW_TTL_MS);
                        }, 1500);
                        document.querySelector('.close-result').addEventListener('click', () => {
                            closeResultView();
                            closeModal(emailBox);
                        });
                    }
                } catch (err) {
                    return;
                }
            }
            showResult();
        
        
        /* DOWNLOAD CERTIFICATE*/
        } else {
            const firstName = capitalize(document.getElementById('firstNameInput').value.trim());
            const lastName = capitalize(document.getElementById('lastNameInput').value.trim());
            const dob = document.getElementById('dobInput').value;
            const email = document.getElementById('emailInput').value.trim();
            const categorySelect = document.getElementById('categorySelect');
            const selectedCategory = categorySelect.value;
            const selectedYear = yearSelect ? yearSelect.value : "";
            if (!firstName) {
                showSpinner();
                setTimeout(() => {
                    hideSpinnerKeepBackground();
                    resetSpinner();
                    openModal(errorBox);
                    errorText.textContent = "Please enter your given first name.";
                }, 2000);
                closeErrorBox.addEventListener('click', function() {
                    closeModal(errorBox);
                    resetSpinner();
                });
                return;
            }
            if (!lastName) {
                showSpinner();
                setTimeout(() => {
                    hideSpinnerKeepBackground();
                    resetSpinner();
                    openModal(errorBox);
                    errorText.textContent = "Please enter your given last name.";
                }, 2000);
                closeErrorBox.addEventListener('click', function() {
                    closeModal(errorBox);
                    resetSpinner();
                });
                return;
            }
            if (!dob) {
                showSpinner();
                setTimeout(() => {
                    hideSpinnerKeepBackground();
                    resetSpinner();
                    openModal(errorBox);
                    errorText.textContent = "Please enter your date of birth.";
                }, 2000);
                closeErrorBox.addEventListener('click', function() {
                    closeModal(errorBox);
                    resetSpinner();
                });
                return;
            }
            if (!selectedYear) {
                showSpinner();
                setTimeout(() => {
                    hideSpinnerKeepBackground();
                    resetSpinner();
                    openModal(errorBox);
                    errorText.textContent = "Please select a year.";
                }, 2000);
                closeErrorBox.addEventListener('click', function() {
                    closeModal(errorBox);
                    resetSpinner();
                });
                return;
            }
            if(!selectedCategory) {
                showSpinner();
                setTimeout(() => {
                    hideSpinnerKeepBackground();
                    resetSpinner();
                    openModal(errorBox);
                    errorText.textContent = "Please select a category.";
                }, 2000);
                closeErrorBox.addEventListener('click', function() {
                    closeModal(errorBox);
                    resetSpinner();
                });
                return;
            }

            async function download() {
                try {
                    resetTempVariables();
                    resetSpinner();
                    showSpinner();

                    await updateStudentInfo(firstName, lastName, dob, email, selectedCategory, selectedYear);

                    if(errorText.textContent === "Server not responding. Please try again.") {
                        showSpinner();
                        setTimeout(() => {
                            hideSpinnerKeepBackground();
                            resetSpinner();
                            openModal(errorBox);
                            errorText.textContent = "Server not responding. Please refresh the page.";
                        }, 2000);
                        closeErrorBox.addEventListener('click', function() {
                            closeModal(errorBox);
                            loadingOverlay2.classList.remove('active');
                        });
                    } else if (tempCategory === null) {
                        showSpinner();
                        setTimeout(() => {
                            hideSpinnerKeepBackground();
                            resetSpinner();
                            openModal(errorBox);
                            errorText.textContent = "Contestant not found, or the result has not been released yet.";
                        }, 2000);
                        closeErrorBox.addEventListener('click', function() {
                            closeModal(errorBox);
                            loadingOverlay2.classList.remove('active');
                        });
                    } else if (!tempCertificates.length) {
                        showSpinner();
                        setTimeout(() => {
                            hideSpinnerKeepBackground();
                            resetSpinner();
                            openModal(errorBox);
                            errorText.textContent = "Certificate has not been released yet.";
                        }, 2000);
                        closeErrorBox.addEventListener('click', function() {
                            closeModal(errorBox);
                            loadingOverlay2.classList.remove('active');
                        });
                    } else {
                        setTimeout(() => {
                            hideSpinnerKeepBackground();
                            resetSpinner();
                            downloadCertificate();
                        }, 2000);
                    }
                } catch (err) {
                    return;
                } 
            };
            download();
        }
        
    });

    // CLOSE BUTTON FOR ALL ERROR MODALS
    document.getElementById('closeError').addEventListener('click', function() {
        closeModal(document.getElementById('errorModal'));
    });

    // SHOW RESULT / 150 MODAL
    function showResultModal(tempFirstName, tempLastName, tempResult, tempCategory, tempYear, isAMC8, isAIME) {
        const modal = document.getElementById('resultBox');
        const name = document.getElementById('resultName');
        const messageText = document.getElementById('resultMessage');
        const scoreText = document.getElementById('resultText');
        const congratulationMessage = document.getElementById('resultCongratulation');
        const displayYear = tempYear || 2026;

        if(isAMC8 == true) {
            congratulationMessage.textContent = 'Congratulations for completing AMC 8!';
            scoreText.textContent = tempResult + ' / 25';
        } else if(isAIME == true) {
            congratulationMessage.textContent = 'Congratulations for completing AIME!';
            scoreText.textContent = tempResult + ' / 15';
        } else {
            congratulationMessage.textContent = 'Congratulations for completing AMC!';
            scoreText.textContent = tempResult + ' / 150';
        }

        const passed = false;
        if(tempFirstName === "" || tempLastName === "") {
            name.textContent = tempFullName;
        } else {
            name.textContent = capitalize(tempFirstName) + " " + capitalize(tempLastName);
        }

        if (passed) {
            messageText.textContent = 'Congratulations for qualifying AIME!';
            setTimeout(() => {
                confetti({
                    particleCount: 300,
                    spread: 300,
                    origin: { y: 0.55 },
                    ticks: 350
                });

                // Move the canvas above modal
                const canvas = document.querySelector('canvas');
                if (canvas) {
                    canvas.style.position = 'fixed';
                    canvas.style.top = '0';
                    canvas.style.left = '0';
                    canvas.style.zIndex = '10000';  // above modal
                    canvas.style.pointerEvents = 'none'; // allow clicks through canvas
                }
            }, 100);
            
        } else {
            messageText.textContent = 'Category: ' + tempCategory + ' ' + displayYear;
            setTimeout(() => {
                confetti({
                    particleCount: 250,
                    spread: 300,
                    origin: { y: 0.55 },
                    ticks: 350
                });

                // Move the canvas above modal
                const canvas = document.querySelector('canvas');
                if (canvas) {
                    canvas.style.position = 'fixed';
                    canvas.style.top = '0';
                    canvas.style.left = '0';
                    canvas.style.zIndex = '10000';  // above modal
                    canvas.style.pointerEvents = 'none'; // allow clicks through canvas
                }
            }, 100);
        }
        openModal(modal);
    };

    // FORMAT NAME
    function capitalize(name) {
        if (!name) return '';
        return name.toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
    }


    
    // LINK FROM RESULT MODAL TO DOWNLOAD CERTIFICATE MODAL
    document.getElementById("openCertLink").addEventListener("click", function(event) {
        event.preventDefault();
        closeResultView();
        headerMessage.textContent = "Download Your Certificate!";
        openModal(document.getElementById("emailBox"));
        resetSpinner();
    });

    /* ENQUIRY MODAL SET UP */
    document.querySelector("#enquiryModal .close-modal").onclick = function() {
        document.getElementById("enquiryForm").reset();
        closeModal(document.getElementById("enquiryModal"));
    }


    /* EMAILJS FUNCTION */
    function sendEnquiryEmail() {
        let parms = {
            name: document.getElementById("enquiryName").value,
            email: document.getElementById("enquiryEmail").value,
            category: document.getElementById("enquiryCategory").value,
            message: document.getElementById("enquiryMessage").value
        };
        emailjs.send("service_8pruku7", "template_hkzn2pc", parms);
        event.preventDefault();
        
    }

    // SUBMIT & SEND ENQUIRY
    document.getElementById("enquirySubmit").addEventListener("click", function(event) {
        const form = document.getElementById("enquiryForm");

        if (!form.checkValidity()) {
            event.preventDefault();
            form.reportValidity();
            return;
        } else {
            submitEnquiry();
        }     
    });


    /* CLOSE MODALS CLICKING OUTSIDE SET UP */
    window.addEventListener("click", function(event) {
        const modal = document.getElementById("resultBox");
        if (event.target === modal) {
            closeResultView();
        }
    });
    window.addEventListener("click", function(event) {
        const modal = document.getElementById("certBox");
        if (event.target === modal) {
            closeModal(modal);
        }
    });
    window.addEventListener("click", function(event) {
        const modal = document.getElementById("emailBox");
        if (event.target === modal) {
            closeModal(modal);
        }
    });
    window.addEventListener("click", function(event) {
        const modal = document.getElementById("errorModal");
        if (event.target === modal) {
            closeModal(modal);
            resetSpinner();
        }
    });
    window.addEventListener("click", function(event) {
        const modal = document.getElementById("enquiryModal");
        if (event.target === modal) {
            closeModal(modal);
        }
    });

    function wait(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    function runProgressBar() {
        return new Promise((resolve) => {
            if (progressBar) progressBar.style.width = '0%';
            let progress = 0;
            const interval = setInterval(() => {
                progress += Math.random() * 5;
                if (progress >= 100) {
                    progress = 100;
                    if (progressBar) progressBar.style.width = '100%';
                    clearInterval(interval);
                    resolve();
                    return;
                }
                if (progressBar) progressBar.style.width = progress + '%';
            }, 200);
        });
    }

    function triggerSingleCertificateDownload(shareLink, index, total) {
        const directLink = getDirectDriveLink(shareLink);
        if (!directLink) return false;
        const link = document.createElement('a');
        link.href = directLink;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.download = total > 1 ? `Certificate-${index + 1}.pdf` : 'Certificate.pdf';
        document.body.appendChild(link);
        link.click();
        link.remove();
        return true;
    }

    // The save window blurs this page. Start the next file only after it closes,
    // so the browser is not asked for two saves at once.
    function waitUntilSaveWindowCloses() {
        return new Promise((resolve) => {
            let settled = false;
            let sawBlur = false;
            const finish = () => {
                if (settled) return;
                settled = true;
                window.removeEventListener('blur', onBlur);
                window.removeEventListener('focus', onFocus);
                clearTimeout(noDialogTimer);
                clearTimeout(safetyTimer);
                resolve();
            };
            const onBlur = () => { sawBlur = true; };
            const onFocus = () => { if (sawBlur) finish(); };
            window.addEventListener('blur', onBlur);
            window.addEventListener('focus', onFocus);
            const noDialogTimer = setTimeout(() => {
                if (!sawBlur) finish();
            }, 1800);
            const safetyTimer = setTimeout(finish, 120000);
        });
    }

    /* DOWNLOAD CERTIFICATE WITH PROGRESS BAR */
    async function downloadCertificate() {
        showDownloadOverlay();
        const message = document.getElementById('downloadLabel');
        const certLinks = (tempCertificates && tempCertificates.length)
            ? [...tempCertificates]
            : (tempCertificate ? [tempCertificate] : []);
        const total = certLinks.length;

        if (!total) {
            message.textContent = "Certificate is unavailable. Please contact us.";
            await wait(2200);
            hideDownloadOverlay();
            closeModal(emailBox);
            return;
        }

        let downloaded = 0;
        for (let i = 0; i < total; i++) {
            message.textContent = `Downloading Certificate ${i + 1}/${total}`;
            if (progressBar) progressBar.style.width = '0%';
            await runProgressBar();
            const saveClosed = i < total - 1 ? waitUntilSaveWindowCloses() : null;
            if (triggerSingleCertificateDownload(certLinks[i], i, total)) {
                downloaded += 1;
            }
            if (saveClosed) {
                message.textContent = `Save certificate ${i + 1}/${total}. The next one starts after you close the save window.`;
                await saveClosed;
            }
        }

        if (downloaded > 0) {
            message.textContent = downloaded > 1
                ? `Download Complete! (${downloaded}/${total})`
                : "Download Complete!";
        } else {
            message.textContent = "Certificate is unavailable. Please contact us.";
        }

        resetTempVariables();
        clearLookupForm();

        await wait(2200);
        hideDownloadOverlay();
        closeModal(emailBox);
        document.getElementById("categorySelect").selectedIndex = 0;
        resetCategorySelectColor();
        if (yearSelect) {
            yearSelect.selectedIndex = 0;
            resetYearSelectColor();
        }
    }


    function submitEnquiry() {
        sendEnquiryEmail();
        showDownloadOverlay();
        const message = document.getElementById('downloadLabel');
        message.textContent = "Submitting enquiry...";

        progressBar.style.width = '0%'; // reset

        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 5; // uneven progress for realism
            if (progress >= 100) {
                setTimeout(() => {
                    message.textContent = "We have received your enquiry!";
                }, 300);
                progress = 100;
                clearInterval(interval);
                
                setTimeout(() => {
                    hideDownloadOverlay();
                    closeModal(document.getElementById("enquiryModal"));
                    document.getElementById("enquiryMessage").value = "";
                }, 2000);
            }
            progressBar.style.width = progress + '%';
        }, 200); // update every 200ms
    }

    
    /* SINGLE PAGE NAVIGATION / REVEAL */
    const navItems = document.querySelectorAll('.nav-item[data-target], .nav-dropdown-item[data-target], .footer-link[data-target]');
    const topNavLinks = document.querySelectorAll('.top-texts > .nav-item[data-target]');
    const topBar = document.querySelector('.top-bar');
    const navToggle = document.getElementById('navToggle');
    const navClose = document.getElementById('navClose');
    const siteNav = document.getElementById('siteNav');
    const navOverlay = document.getElementById('navOverlay');
    const aimeDropdown = document.getElementById('aimeDropdown');
    const aimeDropdownTrigger = document.getElementById('aimeDropdownTrigger');
    const aimeDropdownMenu = document.getElementById('aimeDropdownMenu');
    const contactTriggers = document.querySelectorAll('.contact-nav');
    const headerHeight = 116;
    const headerOffset = 92;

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

    if (aimeDropdown && aimeDropdownTrigger && aimeDropdownMenu) {
        const menuItems = Array.from(aimeDropdownMenu.querySelectorAll('.nav-dropdown-item'));

        aimeDropdownTrigger.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            const isOpen = aimeDropdown.classList.contains('is-open');
            if (isOpen) closeAimeDropdown();
            else openAimeDropdown();
        });

        aimeDropdownTrigger.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
                if (event.key === 'ArrowDown') {
                    event.preventDefault();
                    openAimeDropdown();
                    if (menuItems[0]) menuItems[0].focus();
                }
            } else if (event.key === 'Escape') {
                closeAimeDropdown();
            }
        });

        aimeDropdownMenu.addEventListener('keydown', (event) => {
            const currentIndex = menuItems.indexOf(document.activeElement);
            if (event.key === 'Escape') {
                event.preventDefault();
                closeAimeDropdown();
                aimeDropdownTrigger.focus();
            } else if (event.key === 'ArrowDown') {
                event.preventDefault();
                const next = menuItems[(currentIndex + 1) % menuItems.length];
                if (next) next.focus();
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                const prev = menuItems[(currentIndex - 1 + menuItems.length) % menuItems.length];
                if (prev) prev.focus();
            }
        });

        document.addEventListener('click', (event) => {
            if (!aimeDropdown.contains(event.target)) {
                closeAimeDropdown();
            }
        });

        aimeDropdown.addEventListener('focusout', (event) => {
            if (!aimeDropdown.contains(event.relatedTarget)) {
                closeAimeDropdown();
            }
        });
    }

    function scrollToSection(targetSection) {
        if (!targetSection) return;

        const sectionTop = targetSection.getBoundingClientRect().top + window.scrollY;
        const sectionHeight = targetSection.offsetHeight;
        const availableHeight = window.innerHeight - headerHeight;
        let y;

        // Keep the hero pinned to the top; center other sections in the visible area below the nav.
        // Registration is tall with a flyer — pin it higher under the nav (don't center).
        if (targetSection.id === 'homeSection') {
            y = 0;
        } else if (targetSection.id === 'registrationSection') {
            y = sectionTop - headerHeight + 28;
        } else if (targetSection.id === 'practiceSection') {
            y = sectionTop - headerHeight - ((availableHeight - sectionHeight) / 2);
        } else if (sectionHeight >= availableHeight) {
            y = sectionTop - headerOffset;
        } else {
            y = sectionTop - headerHeight - ((availableHeight - sectionHeight) / 2);
        }

        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    }

    if (navToggle) {
        navToggle.addEventListener('click', () => {
            const isOpen = siteNav && siteNav.classList.contains('is-open');
            if (isOpen) closeMobileNav();
            else openMobileNav();
        });
    }
    if (navOverlay) navOverlay.addEventListener('click', closeMobileNav);
    if (navClose) navClose.addEventListener('click', closeMobileNav);

    navItems.forEach(item => {
        item.addEventListener('click', (event) => {
            event.preventDefault();
            const targetId = item.getAttribute('data-target');
            const targetSection = document.getElementById(targetId);
            if (!targetSection) return;
            closeAimeDropdown();
            closeMobileNav();
            requestAnimationFrame(() => scrollToSection(targetSection));
        });
    });

    contactTriggers.forEach((trigger) => {
        trigger.addEventListener('click', () => {
            openModal(document.getElementById('enquiryModal'));
            closeMobileNav();
        });
    });

    const enquiryCategory = document.getElementById('enquiryCategory');
    if (enquiryCategory) {
        enquiryCategory.style.color = PLACEHOLDER_COLOR;
        enquiryCategory.addEventListener('change', function() {
            this.style.color = this.value ? '#111111' : PLACEHOLDER_COLOR;
        });
    }

    const homeButtons = document.querySelectorAll('.home-button[data-target], .registration-btn[data-target]');

    homeButtons.forEach((button) => {
        button.addEventListener('click', () => {
            const targetId = button.getAttribute('data-target');
            const targetSection = document.getElementById(targetId);
            scrollToSection(targetSection);
        });
    });

    document.querySelectorAll('.reveal-section').forEach((section) => {
        section.classList.add('is-visible');
    });

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.getAttribute('id');
            topNavLinks.forEach((nav) => {
                nav.classList.toggle('active', nav.getAttribute('data-target') === id);
            });
            if (aimeDropdownTrigger) {
                aimeDropdownTrigger.classList.toggle('active', id === 'aimeSection');
            }
        });
    }, { threshold: 0.35, rootMargin: "-10% 0px -45% 0px" });
    document.querySelectorAll('main section[id]').forEach(sec => sectionObserver.observe(sec));

    if (window.location.hash) {
        const hashTarget = document.getElementById(window.location.hash.slice(1));
        if (hashTarget) {
            requestAnimationFrame(() => scrollToSection(hashTarget));
        }
    }

    if (topBar) {
        const updateTopBarState = () => {
            topBar.classList.toggle('scrolled', window.scrollY > 4);
        };
        updateTopBarState();
        window.addEventListener('scroll', updateTopBarState, { passive: true });
    }

    
});