// =====================
// 🌐 E-LEARN PLATFORM SCRIPT
// =====================

// ---------- 1️⃣ MOCK COURSE DATA ----------
const courses = [
  {
    id: 1,
    title: "Introduction to Web Development",
    description:
      "Learn the basics of HTML, CSS, and JavaScript — the core building blocks of the web.",
    lessons: [
      { id: 1, title: "Getting Started with HTML", completed: false },
      { id: 2, title: "Styling with CSS", completed: false },
      { id: 3, title: "JavaScript Fundamentals", completed: false },
    ],
  },
  {
    id: 2,
    title: "UI/UX Design Principles",
    description:
      "Discover design thinking, usability, and how to create intuitive interfaces.",
    lessons: [
      { id: 1, title: "Understanding Users", completed: false },
      { id: 2, title: "Wireframes & Prototypes", completed: false },
      { id: 3, title: "Visual Design Basics", completed: false },
    ],
  },
  {
    id: 3,
    title: "Data Science for Beginners",
    description:
      "An introduction to data analysis, visualization, and basic machine learning concepts.",
    lessons: [
      { id: 1, title: "What is Data Science?", completed: false },
      { id: 2, title: "Exploring Data with Python", completed: false },
      { id: 3, title: "Data Visualization", completed: false },
    ],
  },
];

// ---------- 2️⃣ HELPER FUNCTIONS ----------
function saveToLocalStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function getFromLocalStorage(key) {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : null;
}

// ---------- 3️⃣ LOGIN PAGE LOGIC ----------
if (document.title.includes("Welcome")) {
  const loginBtn = document.getElementById("login-btn");
  loginBtn.addEventListener("click", () => {
    const username = document.getElementById("username").value.trim();
    if (username === "") {
      alert("Please enter your username");
      return;
    }
    localStorage.setItem("elearnUser", username);
    window.location.href = "home.html";
  });
}

// ---------- 4️⃣ HOME PAGE LOGIC ----------
if (document.title.includes("Dashboard")) {
  const user = localStorage.getItem("elearnUser");
  const welcomeUser = document.getElementById("welcome-user");
  const courseList = document.getElementById("course-list");

  if (!user) {
    window.location.href = "index.html";
  } else {
    welcomeUser.textContent = `Welcome, ${user}!`;
  }

  // Load saved progress
  let progressData = getFromLocalStorage("courseProgress") || {};

  // Render courses
  function renderCourses() {
    courseList.innerHTML = "";
    courses.forEach((course) => {
      const isCompleted = progressData[course.id]?.completed || false;
      const card = document.createElement("div");
      card.classList.add("course-card");
      card.innerHTML = `
        <h3>${course.title}</h3>
        <p>${course.description}</p>
        <button class="btn primary-btn" onclick="viewCourse(${course.id})">View Course</button>
        ${
          isCompleted
            ? '<span class="badge-completed">✅ Completed</span>'
            : ""
        }
      `;
      courseList.appendChild(card);
    });
  }

  renderCourses();

  // Logout
  document.getElementById("logout-btn").addEventListener("click", () => {
    localStorage.removeItem("elearnUser");
    window.location.href = "index.html";
  });
}

// ---------- 5️⃣ COURSE DETAIL PAGE LOGIC ----------
if (document.title.includes("Course Details")) {
  // Parse URL parameters to get course ID
  const urlParams = new URLSearchParams(window.location.search);
  const courseId = parseInt(urlParams.get("id"));

  const course = courses.find((c) => c.id === courseId);

  if (!course) {
    document.body.innerHTML = "<h2>Course not found.</h2>";
  } else {
    const title = document.getElementById("course-title");
    const lessonsContainer = document.getElementById("lessons-container");
    const progressInfo = document.getElementById("progress-info");
    const progressFill = document.querySelector(".progress-fill");
    const completeBtn = document.getElementById("complete-course-btn");

    title.textContent = course.title;

    let progressData = getFromLocalStorage("courseProgress") || {};
    let currentProgress = progressData[courseId] || {
      lessonsCompleted: [],
      completed: false,
    };

    // Render lessons
    function renderLessons() {
      lessonsContainer.innerHTML = "";
      course.lessons.forEach((lesson) => {
        const lessonDiv = document.createElement("div");
        lessonDiv.classList.add("lesson");
        if (currentProgress.lessonsCompleted.includes(lesson.id)) {
          lessonDiv.classList.add("completed");
        }

        lessonDiv.innerHTML = `
          <span>${lesson.title}</span>
          <button class="btn small-btn" onclick="toggleLesson(${lesson.id})">${
          currentProgress.lessonsCompleted.includes(lesson.id)
            ? "Completed"
            : "Mark as Done"
        }</button>
        `;
        lessonsContainer.appendChild(lessonDiv);
      });
      updateProgress();
    }

    // Toggle lesson completion
    window.toggleLesson = (lessonId) => {
      const index = currentProgress.lessonsCompleted.indexOf(lessonId);
      if (index > -1) {
        currentProgress.lessonsCompleted.splice(index, 1);
      } else {
        currentProgress.lessonsCompleted.push(lessonId);
      }
      saveProgress();
      renderLessons();
    };

    // Update progress bar
    function updateProgress() {
      const totalLessons = course.lessons.length;
      const completedLessons = currentProgress.lessonsCompleted.length;
      const percent = Math.round((completedLessons / totalLessons) * 100);
      progressFill.style.width = `${percent}%`;
      progressInfo.textContent = `${completedLessons} of ${totalLessons} lessons completed (${percent}%)`;

      if (percent === 100) {
        currentProgress.completed = true;
        saveProgress();
      }
    }

    // Save progress to localStorage
    function saveProgress() {
      let allProgress = getFromLocalStorage("courseProgress") || {};
      allProgress[courseId] = currentProgress;
      saveToLocalStorage("courseProgress", allProgress);
    }

    // Mark course as completed
    completeBtn.addEventListener("click", () => {
      currentProgress.completed = true;
      currentProgress.lessonsCompleted = course.lessons.map((l) => l.id);
      saveProgress();
      renderLessons();
      alert("🎉 Course marked as completed!");
    });

    // Initial render
    renderLessons();
  }
}

// ---------- 6️⃣ COURSE NAVIGATION ----------
function viewCourse(id) {
  window.location.href = `course.html?id=${id}`;
}
