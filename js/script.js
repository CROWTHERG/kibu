// Toggle hamburger menu
function toggleMenu() {
  const navLinks = document.getElementById('navLinks');
  navLinks.classList.toggle('active');

  // Close all dropdowns when hamburger closes
  if (!navLinks.classList.contains('active')) {
    closeAllDropdowns();
  }
}

// Enable mobile dropdown toggle on arrow click
document.querySelectorAll('.dropdown > a').forEach(link => {
  link.addEventListener('click', function (e) {
    if (window.innerWidth <= 768) {
      const arrow = this.querySelector('.arrow'); // Get arrow inside <a>
      const clickX = e.clientX; // X position of click
      const arrowRect = arrow.getBoundingClientRect();

      // Check if click was on the arrow area
      if (
        clickX >= arrowRect.left &&
        clickX <= arrowRect.right
      ) {
        e.preventDefault(); // Prevent navigation
        this.parentElement.classList.toggle('active');
      }
      // Otherwise, let it navigate as normal
    }
  });
});

// Close all dropdowns
function closeAllDropdowns() {
  document.querySelectorAll('.dropdown').forEach(dropdown => {
    dropdown.classList.remove('active');
  });
}

// Close hamburger menu & dropdowns when clicking outside
document.addEventListener('click', function (event) {
  const navLinks = document.getElementById('navLinks');
  const hamburger = document.querySelector('.hamburger');

  if (
    !navLinks.contains(event.target) &&
    !hamburger.contains(event.target)
  ) {
    navLinks.classList.remove('active');
    closeAllDropdowns();
  }
});

// ==============================
// About Slider Logic (unchanged)
// ==============================
let slideIndex = 0;
const slides = document.querySelectorAll(".slide");

function showSlide(index) {
  slides.forEach((slide, i) => {
    slide.classList.remove("active");
    if (i === index) slide.classList.add("active");
  });
}

function nextSlide() {
  slideIndex = (slideIndex + 1) % slides.length;
  showSlide(slideIndex);
}

function prevSlide() {
  slideIndex = (slideIndex - 1 + slides.length) % slides.length;
  showSlide(slideIndex);
}

// Auto slide every 3 seconds
setInterval(nextSlide, 3000);
