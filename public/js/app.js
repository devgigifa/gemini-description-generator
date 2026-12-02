const postsGrid = document.getElementById("postsGrid");
const uploadForm = document.getElementById("uploadForm");
const imageInput = document.getElementById("imagemInput");
const fileName = document.getElementById("fileName");
const submitBtn = document.getElementById("submitBtn");
const statusMsg = document.getElementById("statusMsg");

const postModal = document.getElementById("postModal");
const modalImg = document.getElementById("modalImg");
const modalDesc = document.getElementById("modalDesc");
const modalId = document.getElementById("modalId");
const modalBackBtn = document.getElementById("modalBackBtn");
const modalDeleteBtn = document.getElementById("modalDeleteBtn");

let postsCache = [];
let selectedPostId = null;

function resolveImageUrl(post) {
  if (post.imgUrl && post.imgUrl.startsWith("http")) {
    return post.imgUrl;
  }
  return `/${post._id}.png`;
}

function resolveDisplayId(post) {
  if (post.imgUrl && post.imgUrl.startsWith("http")) {
    const file = post.imgUrl.split("/").pop();
    if (file) return file.replace(/\.[^.]+$/, "");
  }
  return post._id;
}

function openModal(post) {
  selectedPostId = post._id;
  modalImg.src = resolveImageUrl(post);
  modalImg.alt = post.alt || "Imagem do post";
  modalDesc.textContent = post.descricao || "Sem descrição";
  modalId.textContent = `ID: ${resolveDisplayId(post)}`;
  postModal.classList.add("open");
}

function closeModal() {
  postModal.classList.remove("open");
  selectedPostId = null;
}

imageInput.addEventListener("change", () => {
  fileName.textContent = imageInput.files.length
    ? imageInput.files[0].name
    : "Nenhum arquivo selecionado";
});

modalBackBtn.addEventListener("click", closeModal);

postModal.addEventListener("click", (e) => {
  if (e.target === postModal) closeModal();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

modalDeleteBtn.addEventListener("click", async () => {
  if (!selectedPostId) return;
  modalDeleteBtn.disabled = true;

  try {
    const res = await fetch(`/posts/${selectedPostId}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete post");
    closeModal();
    await loadPosts();
  } catch (err) {
    statusMsg.textContent = "Erro ao excluir post.";
  } finally {
    modalDeleteBtn.disabled = false;
  }
});

async function loadPosts() {
  try {
    const res = await fetch("/posts");
    if (!res.ok) throw new Error("Failed to fetch posts");
    const posts = await res.json();
    postsCache = posts;

    if (!posts.length) {
      postsGrid.innerHTML = `<div class="empty">Nenhum post encontrado ainda.</div>`;
      return;
    }

    postsGrid.innerHTML = posts
      .map(
        (post, index) => `
          <article class="card" data-index="${index}">
            <img src="${resolveImageUrl(post)}" alt="${post.alt || "Imagem do post"}" />
            <div class="card-body">
              <p class="card-desc">${post.descricao || "Sem descrição"}</p>
              <span class="card-id">ID: ${resolveDisplayId(post)}</span>
            </div>
          </article>
        `
      )
      .join("");

    postsGrid.querySelectorAll(".card").forEach((card) => {
      card.addEventListener("click", () => {
        const post = postsCache[Number(card.dataset.index)];
        if (post) openModal(post);
      });
    });
  } catch (err) {
    postsGrid.innerHTML = `<div class="empty">Erro ao carregar posts.</div>`;
  }
}

uploadForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!imageInput.files.length) return;

  const formData = new FormData();
  formData.append("imagem", imageInput.files[0]);

  submitBtn.disabled = true;
  statusMsg.textContent = "Enviando imagem...";

  try {
    const res = await fetch("/upload", { method: "POST", body: formData });
    if (!res.ok) throw new Error("Upload failed");
    const data = await res.json();

    statusMsg.textContent = "Gerando descrição com Gemini...";
    const putRes = await fetch(`/upload/${data.insertedId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ alt: "Imagem enviada pelo usuário" })
    });

    if (putRes.ok) {
      statusMsg.textContent = "Imagem enviada e descrição gerada com sucesso!";
    } else {
      const errData = await putRes.json().catch(() => ({}));
      statusMsg.textContent = `Imagem enviada, mas erro ao gerar descrição: ${errData.error || "verifique a GEMINI_API_KEY"}`;
    }

    imageInput.value = "";
    fileName.textContent = "Nenhum arquivo selecionado";
    await loadPosts();
  } catch (err) {
    statusMsg.textContent = "Erro ao enviar imagem.";
  } finally {
    submitBtn.disabled = false;
  }
});

loadPosts();
