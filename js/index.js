// DOM SELECTORS
let sidebar = document.getElementById("sidebar");
let menuOpenBtn = document.getElementById("menuOpenBtn");
let menuCloseBtn = document.getElementById("menuCloseBtn");
let sidebarLinks = document.querySelectorAll(".sidebar-link");

let searchSection = document.getElementById("searchSection");
let controlsSection = document.getElementById("controlsSection");
let contactSection = document.getElementById("contactSection");
let controlsRow = document.getElementById("controlsRow");

let searchByName = document.getElementById("searchByName");
let searchByLetter = document.getElementById("searchByLetter");
let mealGrid = document.getElementById("mealsGrid");

let mealModal = document.getElementById("mealModal");
let mealModalClose = document.getElementById("mealModalClose");
let mealModalTitle = document.getElementById("mealModalTitle");
let mealModalImg = document.getElementById("mealModalImg");
let mealModalInstructions = document.getElementById("mealModalInstructions");
let mealModalIngredients = document.getElementById("mealModalIngredients");

let contactForm = document.getElementById("contactForm");
let nameInput = document.getElementById("nameInput");


// STATE
let API = "https://www.themealdb.com/api/json/v1/1/";
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

// HELPERS
async function fetchJson(url) {
  try {
    let res = await fetch(url);
    return await res.json();
  } catch (err) {
    console.error("Fetch failed", err);
    return null;
  }
}

function showLoading() {
  mealGrid.innerHTML = `<p class="text-center py-5 text-muted">Loading...</p>`;
}

// RENDERERS
function renderMeals(meals) {
  mealGrid.innerHTML = "";
  if (!meals || meals.length === 0) {
    mealGrid.innerHTML = `<p class="text-center py-5 text-muted">No meals found.</p>`;
    return;
  }

  let grid = document.createElement("div");
  grid.className = "meal-grid row g-3";

  meals.slice(0, 36).forEach((meal) => {
    let isFav = favorites.includes(meal.idMeal); // Heart ممتلئ إذا موجود في favorites

    let mealItem = document.createElement("div");
    mealItem.className = "meal-item col-12 col-sm-6 col-md-4 col-lg-3";
    mealItem.tabIndex = 0;
    mealItem.dataset.id = meal.idMeal;

    mealItem.innerHTML = `
      <div class="card bg-dark text-white h-100">
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}" class="card-img-top meal-thumb">
        <div class="meal-card-body card-body d-flex justify-content-between align-items-center">
          <h6 class="card-title mb-0">${meal.strMeal}</h6>
          <button class="fav-btn btn btn-link p-0 text-${isFav ? "danger" : "light"}" data-id="${meal.idMeal}">
            <i class="fa${isFav ? "s" : "r"} fa-heart"></i>
          </button>
        </div>
      </div>
    `;

    // Open modal
    mealItem.addEventListener("click", (e) => {
      if (e.target.closest(".fav-btn")) return;
      openMealDetails(meal.idMeal);
    });
    mealItem.addEventListener("keydown", (e) => {
      if (e.key === "Enter") openMealDetails(meal.idMeal);
    });

    // Favorite toggle
    mealItem.querySelector(".fav-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      toggleFavorite(meal.idMeal, e.target.closest(".fav-btn"));
    });

    grid.appendChild(mealItem);
  });

  mealGrid.appendChild(grid);
}

// FAVORITES
function toggleFavorite(id, btn) {
  let index = favorites.indexOf(id);
  if (index >= 0) {
    favorites.splice(index, 1);
    btn.innerHTML = `<i class="far fa-heart"></i>`;
    btn.classList.replace("text-danger", "text-light");
  } else {
    favorites.push(id);
    btn.innerHTML = `<i class="fas fa-heart"></i>`;
    btn.classList.replace("text-light", "text-danger");
  }
  localStorage.setItem("favorites", JSON.stringify(favorites));
}

// MODAL
async function openMealDetails(id) {
  let data = await fetchJson(`${API}lookup.php?i=${id}`);
  if (!data || !data.meals) return;
  let meal = data.meals[0];

  mealModalTitle.textContent = meal.strMeal;
  mealModalImg.src = meal.strMealThumb;
  mealModalInstructions.textContent = meal.strInstructions || "";

  mealModalIngredients.innerHTML = "";
  for (let i = 1; i <= 20; i++) {
    let ing = meal[`strIngredient${i}`];
    let measure = meal[`strMeasure${i}`] || "";
    if (ing && ing.trim()) {
      let li = document.createElement("li");
      li.textContent = `${ing} — ${measure}`;
      mealModalIngredients.appendChild(li);
    }
  }

  mealModal.classList.remove("hidden");
}

mealModalClose.addEventListener("click", () =>
  mealModal.classList.add("hidden")
);
mealModal.addEventListener("click", (e) => {
  if (e.target === mealModal) mealModal.classList.add("hidden");
});

// SIDEBAR
menuOpenBtn.addEventListener("click", () => {
  sidebar.classList.add("active");
  sidebar.setAttribute("aria-hidden", "false");
});
menuCloseBtn.addEventListener("click", () => {
  sidebar.classList.remove("active");
  sidebar.setAttribute("aria-hidden", "true");
});

sidebarLinks.forEach((link) => {
  link.addEventListener("click", async () => {
    let action = link.dataset.action;
    sidebar.classList.remove("active");

    // Hide all sections
    searchSection.classList.add("d-none");
    controlsSection.classList.add("d-none");
    contactSection.classList.add("d-none");
    controlsRow.innerHTML = "";
    mealGrid.innerHTML = "";

    if (action === "search") {
      searchSection.classList.remove("d-none");
      searchByName.value = "";
      searchByLetter.value = "";
      await searchByNameFn("");
    } else if (action === "categories") {
      controlsSection.classList.remove("d-none");
      await loadList(
        "Categories",
        "list.php?c=list",
        (i) => i.strCategory,
        (v) => fetchAndShow(`${API}filter.php?c=${encodeURIComponent(v)}`)
      );
    } else if (action === "area") {
      controlsSection.classList.remove("d-none");
      await loadList(
        "Areas",
        "list.php?a=list",
        (i) => i.strArea,
        (v) => fetchAndShow(`${API}filter.php?a=${encodeURIComponent(v)}`)
      );
    } else if (action === "ingredients") {
      controlsSection.classList.remove("d-none");
      await loadList(
        "Ingredients",
        "list.php?i=list",
        (i) => i.strIngredient,
        (v) => fetchAndShow(`${API}filter.php?i=${encodeURIComponent(v)}`)
      );
    } else if (action === "contact") {
      contactSection.classList.remove("d-none");
    } else if (action === "favorites") {
      // Show favorites
      if (favorites.length === 0) {
        mealGrid.innerHTML = `<p class="text-center py-5 text-muted">No favorites yet.</p>`;
      } else {
        showLoading();
        let favMeals = [];
        for (let id of favorites) {
          let data = await fetchJson(`${API}lookup.php?i=${id}`);
          if (data && data.meals) favMeals.push(data.meals[0]);
        }
       renderMeals(favMeals);;
      }
    }
  });
});

// LIST LOADER
async function loadList(title, endpoint, mapFn, onClick) {
  controlsRow.innerHTML = `<div class="card bg-dark text-white mb-3"><div class="card-body"><h6>${title}</h6><div id="controlsList" class="d-flex flex-wrap gap-2 mt-2"></div></div></div>`;
  let controlsList = document.getElementById("controlsList");
  let data = await fetchJson(API + endpoint);
  if (!data) {
    controlsList.innerHTML = '<div class="text-muted">Failed to load</div>';
    return;
  }
  (data.meals || []).slice(0, 40).forEach((item) => {
    let val = mapFn(item);
    let btn = document.createElement("button");
    btn.className = "btn btn-sm btn-outline-light";
    btn.textContent = val;
    btn.addEventListener("click", () => onClick(val));
    controlsList.appendChild(btn);
  });
}

// FETCH & SHOW
async function fetchAndShow(url) {
  showLoading();
  let data = await fetchJson(url);
  renderMeals(data ? data.meals : null);
}

// SEARCH
async function searchByNameFn(name) {
  let q = name ? encodeURIComponent(name) : "";
  let data = await fetchJson(`${API}search.php?s=${q}`);
  renderMeals(data && data.meals ? data.meals : null);
}

async function searchByLetterFn(letter) {
  if (!letter) {
    mealGrid.innerHTML = "";
    return;
  }
  let data = await fetchJson(
    `${API}search.php?f=${encodeURIComponent(letter)}`
  );
  renderMeals(data && data.meals ? data.meals : null);
}

// DEBOUNCE
let debounceTimer;
searchByName.addEventListener("input", () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(
    () => searchByNameFn(searchByName.value.trim()),
    350
  );
});

searchByLetter.addEventListener("input", () => {
  let val = searchByLetter.value.trim().toLowerCase();
  if (val.length) searchByLetterFn(val[0]);
  else mealGrid.innerHTML = "";
});

// INIT
window.addEventListener("DOMContentLoaded", async () => {
  await searchByNameFn("");
});


// VALIDATION FOR CONTACT FORM
contactForm.addEventListener("submit", (e) => {
  e.preventDefault(); 

  const name = document.getElementById("nameInput").value.trim();
  const email = document.getElementById("emailInput").value.trim();
  const phone = document.getElementById("phoneInput").value.trim();
  const password = document.getElementById("passwordInput").value.trim();

  // REGEX
  const nameRegex = /^[a-zA-Z\s]{3,}$/; 
  const emailRegex = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;
  const phoneRegex = /^01[0-9]{9}$/;
  const passwordRegex = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z]).{8,}$/; 

  if (!nameRegex.test(name)) {
    alert("Enter a valid name (at least 3 letters).");
    return;
  }
  if (!emailRegex.test(email)) {
    alert("Enter a valid email.");
    return;
  }
  if (!phoneRegex.test(phone)) {
    alert("Enter a valid Egyptian phone number (e.g., 01012345678).");
    return;
  }
  if (!passwordRegex.test(password)) {
    alert("Password must be at least 8 characters and include uppercase, lowercase, and a number.");
    return;
  }

  alert("Form submitted successfully!");
  contactForm.submit();
});
