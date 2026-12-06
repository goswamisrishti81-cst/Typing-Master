
// ==========================================
// 1. HOME PAGE - DOM MANIPULATION
// ==========================================

let exploreButton = document.getElementById("exploreBtn");

if (exploreButton) {

    exploreButton.addEventListener("click", function () {

        let heading = document.getElementById("welcomeText");

        heading.innerText = "Your Typing Journey Starts Here!";

        heading.style.color = "#4ADE80";

    });

}


// ==========================================
// 2. KEYBOARD PAGE - INTERACTIVE KEYS
// ==========================================

let keys = document.querySelectorAll(".key");

keys.forEach(function (key) {

    key.addEventListener("click", function () {

        keys.forEach(function (k) {
            k.classList.remove("selected");
        });

        key.classList.add("selected");

        let info = document.getElementById("keyInfo");

        if (info) {
            info.innerText = "You selected key: " + key.innerText;
        }

    });

});


// ==========================================
// 3. LESSONS PAGE - XML DATA LOADING
// ==========================================

let lessonContainer = document.getElementById("lessonContainer");

if (lessonContainer) {

    let loadingMessage = document.getElementById("loadingMessage");

    fetch("./data.xml")

        .then(function (response) {

            if (!response.ok) {
                throw new Error("XML file not found. Check data.xml location.");
            }

            return response.text();

        })

        .then(function (xmlText) {

            // Convert XML text into XML document

            let parser = new DOMParser();

            let xmlDocument = parser.parseFromString(
                xmlText,
                "application/xml"
            );

            // Check XML structure

            let error = xmlDocument.querySelector("parsererror");

                        if (error) {
                                        throw new Error("XML file contains syntax errors.");
                                                    }

            // Get all lesson elements

            let lessons = xmlDocument.querySelectorAll(
                "typingMaster > lessons > lesson"
            );

            if (lessons.length === 0) {
                throw new Error("No lessons found in XML file.");
            }

            // Clear previous content

            lessonContainer.innerHTML = "";

            // Create lesson cards dynamically

            lessons.forEach(function (lesson) {

                let title = lesson.querySelector("title");
                let level = lesson.querySelector("level");
                let description = lesson.querySelector("description");
                let duration = lesson.querySelector("duration");

                if (!title || !level || !description || !duration) {
                    throw new Error("A lesson is missing required information.");
                }

                let card = document.createElement("div");

                card.className = "card";

                let heading = document.createElement("h3");
                heading.textContent = title.textContent;

                let levelText = document.createElement("p");
                levelText.textContent = "Level: " + level.textContent;

                let desc = document.createElement("p");
                desc.textContent = description.textContent;

                let time = document.createElement("p");
                time.textContent = "Duration: " + duration.textContent;

                let button = document.createElement("a");

                button.href = "test.html";
                button.className = "btn";
                button.textContent = "Practice Now";

                card.appendChild(heading);
                card.appendChild(levelText);
                card.appendChild(desc);
                card.appendChild(time);
                card.appendChild(button);

                lessonContainer.appendChild(card);

            });

            loadingMessage.textContent =
                lessons.length + " lessons loaded successfully!";

            loadingMessage.style.color = "#4ADE80";

        })

        .catch(function (error) {

            loadingMessage.textContent =
                "Error: " + error.message;

            loadingMessage.style.color = "#FF7070";

        });

}


// ==========================================
// 4. TYPING TEST - TIMER AND CALCULATIONS
// ==========================================

let typingInput = document.getElementById("typingInput");

if (typingInput) {

    let sampleText =
        "Practice typing every day to improve your speed and accuracy.";

    let typingText = document.getElementById("typingText");

    let timerDisplay = document.getElementById("timer");
    let wpmDisplay = document.getElementById("wpm");
    let accuracyDisplay = document.getElementById("accuracy");

    let correctDisplay = document.getElementById("correctCount");
    let incorrectDisplay = document.getElementById("incorrectCount");

    let bestDisplay = document.getElementById("bestScore");

    let restartButton = document.getElementById("restartBtn");

    let testMessage = document.getElementById("testMessage");

    let timeLeft = 60;

    let timer = null;

    let started = false;
    let finished = false;

    let bestScore =
        Number(localStorage.getItem("bestScore")) || 0;

    bestDisplay.innerText = bestScore;


    // DISPLAY SAMPLE TEXT

    function displaySampleText() {

        typingText.innerHTML = "";

        for (let i = 0; i < sampleText.length; i++) {

            let span = document.createElement("span");

            span.textContent = sampleText[i];

            typingText.appendChild(span);

        }

    }


    // UPDATE TYPING RESULTS

    function updateResults() {

        let typedText = typingInput.value;

        let correct = 0;
        let incorrect = 0;

        let spans = typingText.querySelectorAll("span");

        // Check each typed character

        for (let i = 0; i < typedText.length; i++) {

            if (i < sampleText.length &&
                typedText[i] === sampleText[i]) {

                correct++;

                spans[i].className = "correct";

            } else {

                incorrect++;

                if (i < sampleText.length) {
                    spans[i].className = "incorrect";
                }

            }

        }

        // Reset remaining character colors

        for (let i = typedText.length; i < spans.length; i++) {

            spans[i].className = "";

        }


        // Calculate accuracy

        let accuracy = typedText.length === 0
            ? 100
            : Math.round((correct / typedText.length) * 100);


        // Calculate WPM

        let elapsedTime = 60 - timeLeft;

        let wpm = elapsedTime > 0
            ? Math.round((correct / 5) / (elapsedTime / 60))
            : 0;


        // Display results

        correctDisplay.innerText = correct;

        incorrectDisplay.innerText = incorrect;

        accuracyDisplay.innerText = accuracy + "%";

        wpmDisplay.innerText = wpm;

    }


    // START TIMER

    function startTimer() {

        if (started || finished) {
            return;
        }

        started = true;

        timer = setInterval(function () {

            timeLeft--;

            timerDisplay.innerText = timeLeft;

            updateResults();

            if (timeLeft <= 0) {

                endTest();

            }

        }, 1000);

    }


    // END TEST

    function endTest() {

        if (finished) {
            return;
        }

        finished = true;

        clearInterval(timer);

        typingInput.disabled = true;

        updateResults();

        let finalWPM = Number(wpmDisplay.innerText);

        if (finalWPM > bestScore) {

            bestScore = finalWPM;

            localStorage.setItem("bestScore", bestScore);

            bestDisplay.innerText = bestScore;

        }

        testMessage.innerText =
            "Test completed! Your typing speed is " +
            finalWPM + " WPM.";

        testMessage.style.color = "#4ADE80";

    }


    // USER STARTS TYPING

    typingInput.addEventListener("input", function () {

        if (typingInput.value.length > 0) {

            startTimer();

        }

        updateResults();

        // Finish if the complete paragraph is typed

        if (typingInput.value.length >= sampleText.length) {

            endTest();

        }

    });


    // RESTART TEST

    restartButton.addEventListener("click", function () {

        clearInterval(timer);

        timer = null;

        timeLeft = 60;

        started = false;

        finished = false;

        typingInput.disabled = false;

        typingInput.value = "";

        timerDisplay.innerText = 60;

        wpmDisplay.innerText = 0;

        accuracyDisplay.innerText = "100%";

        correctDisplay.innerText = 0;

        incorrectDisplay.innerText = 0;

        testMessage.innerText = "";

        displaySampleText();

        updateResults();

        typingInput.focus();

    });


    // INITIALIZE TEST

    displaySampleText();

    updateResults();

}


// ==========================================
// 5. ABOUT PAGE - FORM VALIDATION
// ==========================================

let contactForm = document.getElementById("contactForm");

if (contactForm) {

    contactForm.addEventListener("submit", function (event) {

        event.preventDefault();

        let name = document.getElementById("name").value.trim();

        let email = document.getElementById("email").value.trim();

        let message = document.getElementById("message").value.trim();

        let formMessage = document.getElementById("formMessage");


        if (name === "" || email === "" || message === "") {

            formMessage.innerText = "Please fill all the fields.";

            formMessage.style.color = "#FF7070";

        }

        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

            formMessage.innerText = "Please enter a valid email.";

            formMessage.style.color = "#FF7070";

        }

        else {

            formMessage.innerText =
                "Thank you! Your form is valid.";

            formMessage.style.color = "#4ADE80";

            contactForm.reset();

        }

    });

}
