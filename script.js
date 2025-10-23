
// Global state
let allSkills = []
let filteredSkills = []
let currentYearFilter = "all"
let currentCategoryFilters = new Set()

// Initialize the application
async function init() {
  try {
    const data = await loadSkillsData()
    allSkills = data.skills
    allSkills.sort((a, b) => a.name.localeCompare(b.name))
    filteredSkills = [...allSkills]

    updateProfile(data.profile)
    updateStats()
    renderSkills()
    setupEventListeners()
    setupIntersectionObserver()
  } catch (error) {
    console.error("Error initializing app:", error)
    showError("Errore nel caricamento dei dati. Riprova più tardi.")
  }
}

// Load skills data from JSON
async function loadSkillsData() {
  try {
    const response = await fetch("skils.json")
    if (!response.ok) {
      throw new Error("Failed to load skills data")
    }
    return await response.json()
  } catch (error) {
    console.error("Error loading JSON:", error)
    throw error
  }
}

// Update profile information
function updateProfile(profile) {
  document.getElementById("profileName").innerHTML = `
    <span class="title-word">${profile.name.split(" ")[0]}</span>
    <span class="title-word">${profile.name.split(" ")[1] || ""}</span>
  `
  document.getElementById("profileSubtitle").textContent = profile.subtitle
  document.getElementById("profileDescription").textContent = profile.description
}

// Update statistics with smooth animation
function updateStats() {
  const totalSkills = filteredSkills.length
  const avgLevel =
    totalSkills > 0 ? Math.round(filteredSkills.reduce((sum, skill) => sum + skill.level, 0) / totalSkills) : 0
  const expertSkills = filteredSkills.filter((skill) => skill.level >= 80).length

  animateNumber("totalSkills", totalSkills)
  animateNumber("avgLevel", avgLevel, "%")
  animateNumber("expertSkills", expertSkills)
}

// Animate number counting with easing
function animateNumber(elementId, targetValue, suffix = "") {
  const element = document.getElementById(elementId)
  const duration = 1500
  const steps = 60
  const increment = targetValue / steps
  let current = 0
  let frame = 0

  const timer = setInterval(() => {
    frame++
    const progress = frame / steps
    const easeProgress = easeOutCubic(progress)
    current = targetValue * easeProgress

    if (progress >= 1) {
      current = targetValue
      clearInterval(timer)
    }
    element.textContent = Math.round(current) + suffix
  }, duration / steps)
}

// Easing function for smooth animation
function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

// Render skills cards
function renderSkills() {
  const container = document.getElementById("skillsContainer")
  const noResults = document.getElementById("noResults")

  container.innerHTML = ""

  if (filteredSkills.length === 0) {
    noResults.style.display = "block"
    return
  }

  noResults.style.display = "none"

  filteredSkills.forEach((skill, index) => {
    const card = createSkillCard(skill, index)
    container.appendChild(card)
  })

  // Trigger animation after cards are added
  requestAnimationFrame(() => {
    const cards = container.querySelectorAll(".skill-card")
    cards.forEach((card, index) => {
      setTimeout(() => {
        const progressFill = card.querySelector(".progress-fill")
        if (progressFill) {
          progressFill.style.width = progressFill.dataset.width
        }
      }, index * 50)
    })
  })
}

// Create a skill card element
function createSkillCard(skill, index) {
  const card = document.createElement("div")
  card.className = "skill-card"
  card.style.animationDelay = `${index * 0.05}s`

  const categoryIcon = getCategoryIcon(skill.category)
  const yearTooltip = `Competenza acquisita durante l'Anno ${skill.year}`
  const categoryTooltip = getCategoryTooltip(skill.category)

  card.innerHTML = `
    <div class="skill-header">
      <h3 class="skill-title">${skill.name}</h3>
      <div class="skill-level">${skill.level}%</div>
    </div>
    <div class="skill-meta">
      <span class="skill-badge badge-year" data-tooltip="${yearTooltip}">Anno ${skill.year}</span>
      <span class="skill-badge badge-category" data-tooltip="${categoryTooltip}">${categoryIcon} ${skill.category}</span>
    </div>
    <div class="skill-progress">
      <div class="progress-bar">
        <div class="progress-fill" style="width: 0%;" data-width="${skill.level}%"></div>
      </div>
    </div>
    <p class="skill-description">${skill.description}</p>
  `

  return card
}

// Get category icon
function getCategoryIcon(category) {
  const icons = {
    Sviluppo: "💻",
    Design: "🎨",
    Sistemi: "⚙️",
    "Soft Skills": "🤝",
  }
  return icons[category] || "📌"
}

function getCategoryTooltip(category) {
  const tooltips = {
    Sviluppo: "Competenze di programmazione e sviluppo software",
    Design: "Competenze di design e user experience",
    Sistemi: "Competenze di sistemi operativi e infrastruttura",
    "Soft Skills": "Competenze trasversali e relazionali",
  }
  return tooltips[category] || "Categoria competenza"
}

// Setup event listeners
function setupEventListeners() {
  // Search input
  const searchInput = document.getElementById("searchInput")
  const searchClear = document.getElementById("searchClear")

  searchInput.addEventListener("input", (e) => {
    handleSearch(e)
    searchClear.style.display = e.target.value ? "flex" : "none"
  })

  searchClear.addEventListener("click", () => {
    searchInput.value = ""
    searchClear.style.display = "none"
    handleSearch({ target: searchInput })
  })

  // Filter buttons
  const filterButtons = document.querySelectorAll(".filter-btn")
  filterButtons.forEach((button) => {
    button.addEventListener("click", handleFilterClick)
  })

  // Smooth scroll for stats
  const statsSection = document.getElementById("statsSection")
  if (statsSection) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            updateStats()
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.5 },
    )

    observer.observe(statsSection)
  }
}

// Setup Intersection Observer for scroll animations
function setupIntersectionObserver() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = "1"
          entry.target.style.transform = "translateY(0)"
        }
      })
    },
    {
      threshold: 0.1,
      rootMargin: "0px 0px -50px 0px",
    },
  )

  // Observe skill cards as they're added
  const observeCards = () => {
    const cards = document.querySelectorAll(".skill-card")
    cards.forEach((card) => observer.observe(card))
  }

  // Initial observation
  setTimeout(observeCards, 100)
}

// Handle search input
function handleSearch(event) {
  const searchTerm = event.target.value.toLowerCase().trim()

  filteredSkills = allSkills.filter((skill) => {
    const matchesSearch =
      skill.name.toLowerCase().includes(searchTerm) ||
      skill.description.toLowerCase().includes(searchTerm) ||
      skill.category.toLowerCase().includes(searchTerm)

    const matchesYear = currentYearFilter === "all" || skill.year === Number.parseInt(currentYearFilter)
    const matchesCategory = currentCategoryFilters.size === 0 || currentCategoryFilters.has(skill.category)

    return matchesSearch && matchesYear && matchesCategory
  })

  updateStats()
  renderSkills()
}

// Handle filter button click
function handleFilterClick(event) {
  const button = event.target.closest(".filter-btn")
  if (!button) return

  const filter = button.dataset.filter
  const category = button.dataset.category

  if (filter) {
    // Year filter
    if (currentYearFilter === filter && filter !== "all") {
      currentYearFilter = "all"
      document.querySelector('.filter-btn[data-filter="all"]').classList.add("active")
      button.classList.remove("active")
    } else {
      currentYearFilter = filter
      document.querySelectorAll(".filter-btn[data-filter]").forEach((btn) => btn.classList.remove("active"))
      button.classList.add("active")
    }
  } else if (category) {
    const allCategoryBtn = document.querySelector('.filter-btn[data-category="all"]');
    const specificCategoryBtns = document.querySelectorAll('.filter-btn[data-category]:not([data-category="all"])');

    // Category filter
    if (category === "all") {
      currentCategoryFilters.clear()
      specificCategoryBtns.forEach(btn => btn.classList.remove('active'))
      allCategoryBtn.classList.add('active')
    } else {
      allCategoryBtn.classList.remove('active')
      if (currentCategoryFilters.has(category)) {
        currentCategoryFilters.delete(category)
        button.classList.remove("active")
      } else {
        currentCategoryFilters.add(category)
        button.classList.add("active")
      }
    }

    // If all specific categories are selected, or none are, default to "all"
    if (currentCategoryFilters.size === specificCategoryBtns.length || currentCategoryFilters.size === 0) {
      currentCategoryFilters.clear();
      specificCategoryBtns.forEach(btn => btn.classList.remove('active'));
      allCategoryBtn.classList.add('active');
    }
  }

  applyFilters()
}

// Apply all active filters
function applyFilters() {
  const searchTerm = document.getElementById("searchInput").value.toLowerCase().trim()

  filteredSkills = allSkills.filter((skill) => {
    const matchesSearch =
      !searchTerm ||
      skill.name.toLowerCase().includes(searchTerm) ||
      skill.description.toLowerCase().includes(searchTerm) ||
      skill.category.toLowerCase().includes(searchTerm)

    const matchesYear = currentYearFilter === "all" || skill.year === Number.parseInt(currentYearFilter)
    const matchesCategory = currentCategoryFilters.size === 0 || currentCategoryFilters.has(skill.category)

    return matchesSearch && matchesYear && matchesCategory
  })

  updateStats()
  renderSkills()
}

// Show error message
function showError(message) {
  const container = document.getElementById("skillsContainer")
  container.innerHTML = `
    <div class="no-results">
      <div class="no-results-icon">⚠️</div>
      <h3>Errore</h3>
      <p>${message}</p>
    </div>
  `
}

// Initialize app when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init)
} else {
  init()
}
