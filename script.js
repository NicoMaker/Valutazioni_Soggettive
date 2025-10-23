// Global state
let allSkills = []
let filteredSkills = []
let currentYearFilter = "all"
let currentCategoryFilter = null

// Initialize the application
async function init() {
  try {
    const data = await loadSkillsData()
    allSkills = data.skills
    filteredSkills = [...allSkills]

    updateProfile(data.profile)
    updateStats()
    renderSkills()
    setupEventListeners()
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
  document.getElementById("profileName").textContent = profile.name
  document.getElementById("profileSubtitle").textContent = profile.subtitle
  document.getElementById("profileDescription").textContent = profile.description
}

// Update statistics
function updateStats() {
  const totalSkills = filteredSkills.length
  const avgLevel =
    totalSkills > 0 ? Math.round(filteredSkills.reduce((sum, skill) => sum + skill.level, 0) / totalSkills) : 0
  const expertSkills = filteredSkills.filter((skill) => skill.level >= 80).length

  animateNumber("totalSkills", totalSkills)
  animateNumber("avgLevel", avgLevel, "%")
  animateNumber("expertSkills", expertSkills)
}

// Animate number counting
function animateNumber(elementId, targetValue, suffix = "") {
  const element = document.getElementById(elementId)
  const duration = 1000
  const steps = 30
  const increment = targetValue / steps
  let current = 0

  const timer = setInterval(() => {
    current += increment
    if (current >= targetValue) {
      current = targetValue
      clearInterval(timer)
    }
    element.textContent = Math.round(current) + suffix
  }, duration / steps)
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
}

// Create a skill card element
function createSkillCard(skill, index) {
  const card = document.createElement("div")
  card.className = "skill-card"
  card.style.animationDelay = `${index * 0.05}s`

  const levelColor = getLevelColor(skill.level)

  card.innerHTML = `
        <div class="skill-header">
            <div>
                <h3 class="skill-title">${skill.name}</h3>
            </div>
            <div class="skill-level">${skill.level}%</div>
        </div>
        <div class="skill-meta">
            <span class="skill-badge badge-year">Anno ${skill.year}</span>
            <span class="skill-badge badge-category">${skill.category}</span>
        </div>
        <div class="skill-progress">
            <div class="progress-bar">
                <div class="progress-fill" style="width: 0%; background: ${levelColor};" data-width="${skill.level}%"></div>
            </div>
        </div>
        <p class="skill-description">${skill.description}</p>
    `

  // Animate progress bar after card is added to DOM
  setTimeout(() => {
    const progressFill = card.querySelector(".progress-fill")
    progressFill.style.width = progressFill.dataset.width
  }, 100)

  return card
}

// Get color based on skill level
function getLevelColor(level) {
  if (level >= 90) return "linear-gradient(90deg, #10b981 0%, #059669 100%)"
  if (level >= 75) return "linear-gradient(90deg, #14b8a6 0%, #0d9488 100%)"
  if (level >= 60) return "linear-gradient(90deg, #3b82f6 0%, #2563eb 100%)"
  return "linear-gradient(90deg, #f59e0b 0%, #d97706 100%)"
}

// Setup event listeners
function setupEventListeners() {
  // Search input
  const searchInput = document.getElementById("searchInput")
  searchInput.addEventListener("input", handleSearch)

  // Filter buttons
  const filterButtons = document.querySelectorAll(".filter-btn")
  filterButtons.forEach((button) => {
    button.addEventListener("click", handleFilterClick)
  })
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
    const matchesCategory = !currentCategoryFilter || skill.category === currentCategoryFilter

    return matchesSearch && matchesYear && matchesCategory
  })

  updateStats() // Le statistiche si aggiornano con i risultati filtrati
  renderSkills()
}

// Handle filter button click
function handleFilterClick(event) {
  const button = event.target
  const filter = button.dataset.filter
  const category = button.dataset.category

  if (filter) { // Filtro per anno
    // Se si clicca sullo stesso filtro anno, lo si disattiva (o si seleziona 'Tutte')
    if (currentYearFilter === filter) {
      currentYearFilter = "all"
    } else {
      currentYearFilter = filter
    }
    // Aggiorna la classe 'active' per i bottoni dell'anno
    document.querySelectorAll('.filter-btn[data-filter]').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`.filter-btn[data-filter="${currentYearFilter}"]`).classList.add('active');

  } else if (category) {
    // Se si clicca sullo stesso filtro categoria, lo si disattiva
    if (currentCategoryFilter === category) {
      currentCategoryFilter = null
      button.classList.remove('active');
    } else {
      // Disattiva il vecchio e attiva il nuovo
      document.querySelectorAll('.filter-btn[data-category]').forEach(btn => btn.classList.remove('active'));
      currentCategoryFilter = category
      button.classList.add('active');
    }
  }

  // Applica i filtri combinati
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
    const matchesCategory = !currentCategoryFilter || skill.category === currentCategoryFilter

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
