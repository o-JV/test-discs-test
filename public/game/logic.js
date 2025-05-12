
  const estadoDoJogo = JSON.parse(localStorage.getItem("estadoDoJogo"));
  console.log("Estado carregado em game.html:", estadoDoJogo);



  document.getElementById("cmdInput").addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      const input = e.target.value.trim();
      if (input) {
        const output = document.getElementById("cmdOutput");
        output.innerText += `> ${input}\n`;
        e.target.value = "";
  

        if (input.toLowerCase() === "help") {
          output.innerText += "Comandos disponíveis: help, stats, inventory\n";
        } else {
          output.innerText += "Comando não reconhecido.\n";
        }
  
        output.scrollTop = output.scrollHeight;
      }
    }
  });
  

nomeplayer = document.getElementById("player-name")

nomeplayer.innerText = `${estadoDoJogo.nomes.jogador}`


function salvarEEncerrar() {
  const estado = {
    nomeProtagonista: estadoDoJogo.nomes.jogador,
    amigos: [
      estadoDoJogo.nomes.aluno1,
      estadoDoJogo.nomes.aluno2,
      estadoDoJogo.nomes.aluno3
    ]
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

const skinSprites = [
  "/public/game/assets/skincolor1.png",
  "/public/game/assets/skincolor2.png",
  "/public/game/assets/skincolor3.png",
];

const hairSprites = [
  "/sprites/cabelo1.png",
  "/sprites/cabelo2.png",
  "/sprites/cabelo3.png",
  "/sprites/cabelo4.png",
  "/sprites/cabelo5.png"
];

const armorSprites = [
  "/sprites/fogo1.png", "/sprites/fogo2.png", "/sprites/fogo3.png",
  "/sprites/agua1.png", "/sprites/agua2.png", "/sprites/agua3.png",
  "/sprites/ar1.png",   "/sprites/ar2.png",   "/sprites/ar3.png",
  "/sprites/terra1.png","/sprites/terra2.png","/sprites/terra3.png",
  "/sprites/luz1.png",  "/sprites/luz2.png",  "/sprites/luz3.png",
  "/sprites/trevas1.png","/sprites/trevas2.png","/sprites/trevas3.png"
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
      ctx.drawImage(img, 0, 0, 96, 96);
    });
  });
}

function loadImage(src) {
  return new Promise(resolve => {
    const img = new Image();
    img.src = src;
    img.onload = () => resolve(img);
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
    alert("Personalização concluída!");
  }
});

updateStepUI();
