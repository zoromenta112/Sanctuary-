const API_URL = "https://69ea497715c7e2d512699eaf.mockapi.io/petpeto/pets";
const petsGrid = document.getElementById("petsGrid");
const statusMessage = document.getElementById("statusMessage");
const petForm = document.getElementById("petForm");
const formSection = document.getElementById("formSection");
const toggleFormBtn = document.getElementById("toggleFormBtn");
const cancelFormBtn = document.getElementById("cancelFormBtn");

toggleFormBtn.addEventListener("click", () => {
  formSection.classList.toggle("hidden");
});

cancelFormBtn.addEventListener("click", () => {
  petForm.reset();
  formSection.classList.add("hidden");
});

document.addEventListener("DOMContentLoaded", () => {
  loadPets();
});

function createPetCard(pet) {
  const card = document.createElement("article");
  card.className = "pet-card";
  card.dataset.id = pet.id;

  card.innerHTML = `
    <h3>${pet.name || "Unnamed Pet"}</h3>
    <p class="pet-meta"><strong>Type:</strong> ${pet.type || "Unknown"}</p>
    <p class="pet-meta"><strong>Color:</strong> ${pet.color || "Unknown"}</p>
    <p class="pet-description">${pet.description || "No description yet."}</p>
    <button class="btn-release" data-id="${pet.id}">Release</button>
  `;

  const releaseBtn = card.querySelector(".btn-release");
  releaseBtn.addEventListener("click", async () => {
    const shouldRelease = window.confirm(`Release ${pet.name}?`);
    if (!shouldRelease) return;

    try {
      await deletePet(pet.id);
      card.remove();
      if (!petsGrid.children.length) {
        statusMessage.textContent = "No magical pets in the sanctuary yet.";
      }
    } catch (error) {
      console.log("Failed to delete pet:", error);
    }
  });

  return card;
}

async function loadPets() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) {
      throw new Error(`GET failed with status ${response.status}`);
    }

    const pets = await response.json();
    petsGrid.innerHTML = "";

    if (!pets.length) {
      statusMessage.textContent = "No magical pets in the sanctuary yet.";
      return;
    }

    statusMessage.textContent = "";
    pets.forEach((pet) => {
      const card = createPetCard(pet);
      petsGrid.appendChild(card);
    });
  } catch (error) {
    console.log("Failed to load pets:", error);
    statusMessage.textContent = "Could not load pets. Check the API URL and try again.";
  }
}

petForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const petData = {
    name: petForm.name.value.trim(),
    type: petForm.type.value,
    color: petForm.color.value.trim(),
    description: petForm.description.value.trim()
  };

  if (!petData.name || !petData.type || !petData.color || !petData.description) {
    console.log("Please fill in all fields.");
    return;
  }

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(petData)
    });

    if (!response.ok) {
      throw new Error(`POST failed with status ${response.status}`);
    }

    const newPet = await response.json();
    const card = createPetCard(newPet);
    petsGrid.prepend(card);
    statusMessage.textContent = "";
    petForm.reset();
    formSection.classList.add("hidden");
  } catch (error) {
    console.log("Failed to add pet:", error);
  }
});

async function deletePet(petId) {
  const response = await fetch(`${API_URL}/${petId}`, {
    method: "DELETE"
  });

  if (!response.ok) {
    throw new Error(`DELETE failed with status ${response.status}`);
  }
}
