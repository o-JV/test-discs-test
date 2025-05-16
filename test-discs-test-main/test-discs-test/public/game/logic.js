
  const estadoDoJogo = JSON.parse(localStorage.getItem("estadoDoJogo"));
  console.log("Estado carregado em game.html:", estadoDoJogo);




  

nomeplayer = document.getElementById("player-name")

nomeplayer.innerText = `${estadoDoJogo.nomes.jogador}`


function salvarEEncerrar() {
  const personagem = JSON.parse(localStorage.getItem("personagemCustomizado"));

  const estado = {
    nomeProtagonista: estadoDoJogo.nomes.jogador,
    amigos: [
      estadoDoJogo.nomes.aluno1,
      estadoDoJogo.nomes.aluno2,
      estadoDoJogo.nomes.aluno3
    ],
    skin: personagem ? {
      pele: personagem.skin,
      cabelo: personagem.cabelo,
      armadura: personagem.armadura
    } : null
  };

  const blob = new Blob([JSON.stringify(estado, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "save.json";
  a.click();
  URL.revokeObjectURL(url);
}



const skinCanvas = document.getElementById("skinCanvas");
const ctx = skinCanvas.getContext("2d");


ctx.imageSmoothingEnabled = false;


const skinSprites = [
  "/public/game/assets/skincolor1.png",
  "/public/game/assets/skincolor2.png",
  "/public/game/assets/skincolor3.png",
];

const hairSprites = [
  "/public/game/sprites/cabelo1.png",
  "/public/game/sprites/cabelo2.png",
  "/public/game/sprites/cabelo3.png",
  "/public/game/sprites/cabelo4.png",
  "/public/game/sprites/cabelo5.png"
];

const armorSprites = [
  "/public/game/sprites/fogo1.png", "/public/game/sprites/fogo2.png", "/public/game/sprites/fogo3.png",
  "/public/game/sprites/agua1.png", "/public/game/sprites/agua2.png", "/public/game/sprites/agua3.png",
  "/public/game/sprites/ar1.png",   "/public/game/sprites/ar2.png",   "/public/game/sprites/ar3.png",
  "/public/game/sprites/terra1.png","/public/game/sprites/terra2.png","/public/game/sprites/terra3.png",
  "/public/game/sprites/luz1.png",  "/public/game/sprites/luz2.png",  "/public/game/sprites/luz3.png",
  "/public/game/sprites/trevas1.png","/public/game/sprites/trevas2.png","/public/game/sprites/trevas3.png"
];

let step = 0; 
let indexes = [0, 0, 0];

const steps = [
  { label: "Escolha a Pele", sprites: skinSprites },
  { label: "Escolha o Cabelo", sprites: hairSprites },
  { label: "Escolha a Armadura", sprites: armorSprites }
];

function drawCharacter() {
  ctx.clearRect(0, 0, skinCanvas.width, skinCanvas.height);

  const imagesToLoad = [
    steps[0].sprites[indexes[0]],
    steps[1].sprites[indexes[1]],
    steps[2].sprites[indexes[2]]
  ];

  Promise.all(imagesToLoad.map(loadImage)).then(images => {
    images.forEach(img => {
      ctx.drawImage(
  img,
  0, 0,     
  32, 32,
  0, 0,
  96, 96
);

    });
  });
}


function loadImage(src) {
  console.log("Carregando:", src);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.src = src + "?v=" + Date.now(); 
    img.onload = () => resolve(img);
    img.onerror = (err) => {
      console.error("Erro ao carregar imagem:", src);
      reject(err);
    };
  });
}


function gerarMiniaturaAvatar(personagem) {
  const avatarCanvas = document.createElement("canvas");
  avatarCanvas.width = 32;
  avatarCanvas.height = 32;
  const avatarCtx = avatarCanvas.getContext("2d");
  avatarCtx.imageSmoothingEnabled = false;

  Promise.all([
    loadImage(personagem.skin),
    loadImage(personagem.cabelo),
    loadImage(personagem.armadura)
  ]).then(images => {
    images.forEach(img => {
      avatarCtx.drawImage(img, 0, 0, 32, 32, 0, 0, 32, 32);
    });

    const dataURL = avatarCanvas.toDataURL();
    const avatarImg = document.getElementById("avatar");
    if (avatarImg) {
      avatarImg.src = dataURL;
    }
  });
}


function updateStepUI() {
  document.getElementById("skinStepLabel").innerText = steps[step].label;
  document.getElementById("optionIndex").innerText = indexes[step] + 1;
  drawCharacter();
}

function nextOption() {
  const list = steps[step].sprites;
  indexes[step] = (indexes[step] + 1) % list.length;
  console.log("Novo índice:", indexes[step]); 
  updateStepUI();
}


function previousOption() {
  const list = steps[step].sprites;
  indexes[step] = (indexes[step] - 1 + list.length) % list.length;
  updateStepUI();
}

skinCanvas.addEventListener("contextmenu", (e) => {
  e.preventDefault();
  if (step < 2) {
    step++;
    updateStepUI();
  } else {
    
    const personagem = {
      skin: skinSprites[indexes[0]],
      cabelo: hairSprites[indexes[1]],
      armadura: armorSprites[indexes[2]]
    };

    localStorage.setItem("personagemCustomizado", JSON.stringify(personagem));

    const container = document.getElementById("personalizacaoContainer");
    if (container) {
      container.remove();
    }
       
        gerarMiniaturaAvatar(personagem);

    alert("Personalização concluída! Dados salvos.");
  }
});

window.onload = () => {
 
  const salvo = localStorage.getItem("personagemCustomizado");
  if (salvo) {
    const personagem = JSON.parse(salvo);
    console.log("Personagem carregado:", personagem);

    gerarMiniaturaAvatar(personagem); 
  }
};


updateStepUI();
