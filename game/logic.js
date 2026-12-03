
const estadoDoJogoSalvo = localStorage.getItem("estadoDoJogo");
if (!estadoDoJogoSalvo) {
  window.location.href = "../prologue/index.html";
  throw new Error("Estado do jogo ausente; redirecionando para o prólogo.");
}
const estadoDoJogo = JSON.parse(estadoDoJogoSalvo);
console.log("Estado carregado em game.html:", estadoDoJogo);

let playerMonsters = []; 
const sistemaDialogo = {
  name: "Narrador",
  isTalking: false,
  currentDialog: 0,
  dialog: []
};

function iniciarDialogoDeSistema(textos) {
  sistemaDialogo.dialog = textos;
  sistemaDialogo.currentDialog = 0;
  sistemaDialogo.isTalking = true;
}

function mostrarIntroducaoInicial() {
  const jaJogou = localStorage.getItem('jaJogouIntro');
  if (jaJogou) return;

  setTimeout(() => {
    iniciarDialogoDeSistema([
      "Após a cerimônia no pátio e a aula com o Professor, você finalmente deu seus primeiros passos como um Herói.",
      "Seu primeiro monstro foi criado com sucesso usando o Disco de Batalha.",
      "O Diretor da Academia pediu para que você o procure em seu escritório no Castelo Real.",
      "DICA: Use as setas ou WASD para andar. Aperte 'X' perto do Diretor para conversar."
    ]);
    localStorage.setItem('jaJogouIntro', 'true');
  }, 1000);
}

let equipeAtual = [];
let idArrastando = null;
let dragOrigemEquipe = null;


const battleState = {
  ativa: false,
  playerMonster: null,
  monstroSelvagem: null,
  turnoJogador: true,
  equipe: [],
  indiceAtual: 0,
  isShrineBattle: false
};

const battleUI = document.getElementById('battleUI');


const nomeplayer = document.getElementById("player-name")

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
  inventory: {
    battleDisks: 0,
    monsters: []
  },
  skin: personagem ? {
    pele: personagem.skin,
    armadura: personagem.armadura,
    cabelo: personagem.cabelo,
    origem: personagem.origem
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
"./assets/skincolor0.5.png",
"./assets/skincolor1.png",
"./assets/skincolor3.png",
"./assets/skincolor4.png",
"./assets/skincolor5.png",
"./assets/skincolor6.png",
];

const hairSprites = [
"./sprites/cabelo1.png",
"./sprites/cabelo2.png",
"./sprites/cabelo3.png",
"./sprites/cabelo4.png",
"./sprites/cabelo5.png",
"./sprites/cabelo6.png",
"./sprites/cabelo9.png",
"./sprites/cabelo10.png",
"./sprites/cabelo11.png",
"./sprites/cabelo12.png",
"./sprites/cabelo13.png",
"./sprites/cabelo14.png",
"./sprites/cabelo15.png",
 "./sprites/solgaleo.png",
 "./sprites/koraidon.png",
 "./sprites/Kazuma.png",
 "./sprites/JVhair.png",
];

const ORIGENS = [
  { nome: "Vulcão", armadura: "./sprites/fogo.png", bg: "./locais/Vulcao.jpg", comum: "Fogo", raro: "Titânio", lendario: "Solar" },
  { nome: "Pradaria", armadura: "./sprites/grama.png", bg: "./locais/Pradaria.jpg", comum: "Grama", raro: "Cristal", lendario: "Opala" },
  { nome: "Oceano", armadura: "./sprites/agua.png", bg: "./locais/Atlantis.jpg", comum: "Água", raro: "Coral", lendario: "Permafrost" },
  { nome: "Vale do Vento", armadura: "./sprites/ar.png", bg: "./locais/aether.jpg", comum: "Ar", raro: "Luz", lendario: "Materia" },
  { nome: "Teslanium", armadura: "./sprites/eletrico.png", bg: "./locais/Teslanium.jpg", comum: "Elétrico", raro: "Rocha", lendario: "Dravita" },
  { nome: "Yharnam", armadura: "./sprites/sangue.png", bg: "./locais/yharnam.jpg", comum: "Sangue", raro: "Trevas", lendario: "Lua" }
];

const RARIDADE_ESTAGIO1 = { comum: 90, raro: 9.9, lendario: 0.1 };
const BONUS_RARIDADE = { comum: 1, raro: 1.2, lendario: 1.5 };

function sortearElementoDaOrigem(origem) {
  const o = ORIGENS.find(x => x.nome === origem);
  if (!o) return "Fogo";
  const roll = Math.random() * 100;
  if (roll < RARIDADE_ESTAGIO1.lendario) return o.lendario;
  if (roll < RARIDADE_ESTAGIO1.lendario + RARIDADE_ESTAGIO1.raro) return o.raro;
  return o.comum;
}

function getRaridade(elemento, origem) {
  const o = ORIGENS.find(x => x.nome === origem);
  if (!o) return "comum";
  if (elemento === o.lendario) return "lendario";
  if (elemento === o.raro) return "raro";
  return "comum";
}

let step = 0; 
let indexes = [0, 0, 0];

const steps = [
{ label: "Escolha a Pele", sprites: skinSprites },
{ label: "Escolha o Cabelo", sprites: hairSprites },
{ label: "Escolha sua Origem", sprites: ORIGENS, isOrigem: true }
];

function drawCharacter() {
ctx.clearRect(0, 0, skinCanvas.width, skinCanvas.height);

const imagesToLoad = [
  steps[0].sprites[indexes[0]],
  steps[1].sprites[indexes[1]],
  steps[2].sprites[indexes[2]].armadura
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
  loadImage(personagem.armadura),
  loadImage(personagem.cabelo),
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
const stepData = steps[step];
const locationBg = document.getElementById("locationBg");
const infoEl = document.getElementById("originInfo");
const charPreview = document.getElementById("characterPreview");

document.getElementById("skinStepLabel").innerText = stepData.label;

if (stepData.isOrigem) {
  const origem = ORIGENS[indexes[step]];
  document.getElementById("optionIndex").innerText = origem.nome;

  if (locationBg) {
    locationBg.src = origem.bg;
    locationBg.style.display = "block";
  }

  if (charPreview) charPreview.style.display = "block";

  if (infoEl) {
    infoEl.innerHTML =
      `<b>${origem.nome}</b><br>` +
      `Comum 90%: <span style="color:#aaffaa">${origem.comum}</span> · ` +
      `Raro 9,9%: <span style="color:#88ccff">${origem.raro}</span> · ` +
      `Lendário 0,1%: <span style="color:#ffaa44">${origem.lendario}</span>`;
    infoEl.style.display = "block";
  }
} else {
  document.getElementById("optionIndex").innerText = indexes[step] + 1;

  if (locationBg) locationBg.style.display = "none";
  if (infoEl) {
    infoEl.innerHTML = "";
    infoEl.style.display = "none";
  }
}

drawCharacter();
}

updateStepUI();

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
function concluirPersonalizacao() {
  if (step < 2) {
    step++;
    updateStepUI();
  } else {
    const personagem = {
      skin: skinSprites[indexes[0]],
      cabelo: hairSprites[indexes[1]],
      armadura: ORIGENS[indexes[2]].armadura,
      origem: ORIGENS[indexes[2]].nome,
      inventario: []
    };

    localStorage.setItem("personagemCustomizado", JSON.stringify(personagem));

    const container = document.getElementById("personalizacaoContainer");
    if (container) {
      container.remove();
    }

    gerarMiniaturaAvatar(personagem);
    document.getElementById("gameContent").classList.remove("hidden");

    iniciarJogo(personagem);

    localStorage.removeItem('jaJogouIntro');
    mostrarIntroducaoInicial();
  }
}























































// INVENTÁRIO E CRIAÇÃO DE MONSTROS




function showInventory() {
const personagemSalvo = localStorage.getItem("personagemCustomizado");
const personagem = personagemSalvo ? JSON.parse(personagemSalvo) : null;

if (personagem) {
  document.getElementById('inventoryModal').style.display = 'block';
  updateInventoryUI(personagem);
} else {
  console.error("Personagem não encontrado no localStorage");
}
}

function hideInventory() {
document.getElementById('inventoryModal').style.display = 'none';
}

function updateInventoryUI(personagem) {
  const inventoryItems = document.getElementById('inventoryItems');
  inventoryItems.innerHTML = '';

  if (!personagem.inventario || personagem.inventario.length === 0) {
    return;
  }

  personagem.inventario.forEach((item, index) => {
    const itemElement = document.createElement('div');
    itemElement.className = 'inventory-item';
    
    const quantidadeBadge = item.quantity > 1 || (item.id === 'fragmento_disco' && item.quantity === 1)
      ? `<span style="color: #ffcc00; font-size: 14px; margin-left: 10px; font-weight: bold;">x${item.quantity}</span>`
      : '';

    // Lógica especial para o Fragmento de Disco
    let botaoExtra = '';
    if (item.id === 'fragmento_disco') {
      if (item.quantity >= 10) {
        botaoExtra = `<button class="use-button" style="color: #4af;" onclick="trocarFragmentosPorDisco()">Criar Disco</button>`;
      } else {
        botaoExtra = `<span style="font-size: 12px; color: #888; margin-left: 10px;">(Faltam ${10 - item.quantity})</span>`;
      }
    } else if (item.usable) {
      botaoExtra = `<button class="use-button" onclick="useItem(${index})">Usar</button>`;
    }

    itemElement.innerHTML =  `
     <div class="item-header">
      <img src="${item.icon}" alt="${item.name}" class="item-icon" style="${item.id === 'fragmento_disco' ? 'image-rendering: pixelated;' : ''}">
      <h3 class="item-name">${item.name} ${quantidadeBadge}</h3>
      ${botaoExtra}
    </div>
    <p class="item-description">${item.description}</p>
  `;
    inventoryItems.appendChild(itemElement);
  });
}

function trocarFragmentosPorDisco() {
  const personagemSalvo = localStorage.getItem("personagemCustomizado");
  if (!personagemSalvo) return;

  const personagem = JSON.parse(personagemSalvo);
  const fragIndex = personagem.inventario.findIndex(i => i.id === 'fragmento_disco');

  if (fragIndex !== -1 && personagem.inventario[fragIndex].quantity >= 10) {
    // Tira 10 fragmentos
    personagem.inventario[fragIndex].quantity -= 10;

    // Se zerar, remove o item do inventário
    if (personagem.inventario[fragIndex].quantity === 0) {
      personagem.inventario.splice(fragIndex, 1);
    }

    // Adiciona o disco de batalha
    personagem.inventario.push({
      id: 'battle_disk',
      name: 'Disco de Batalha',
      description: 'Permite criar e invocar monstros',
      icon: './assets/icons8-disk-48-item.png',
      usable: true,
      onUse: 'battleDiskUse'
    });

    localStorage.setItem("personagemCustomizado", JSON.stringify(personagem));
    alert("Você juntou 10 fragmentos e criou um Disco de Batalha!");
    showInventory(); // Atualiza a tela na hora
  }
}







function adicionarFragmento(qtd) {
  const personagemSalvo = localStorage.getItem("personagemCustomizado");
  if (!personagemSalvo) return;

  const personagem = JSON.parse(personagemSalvo);
  if (!personagem.inventario) personagem.inventario = [];

  const fragmento = personagem.inventario.find(item => item.id === 'fragmento_disco');
  if (fragmento) {
    fragmento.quantity = (Number(fragmento.quantity) || 0) + qtd;
  } else {
    personagem.inventario.push({
      id: 'fragmento_disco',
      name: 'Fragmento de Disco',
      description: 'Um pedaço quebrado de um disco de batalha. Junte 10 para formar um novo.',
      icon: './assets/fragmento.png',
      quantity: qtd,
      usable: false
    });
  }

  localStorage.setItem("personagemCustomizado", JSON.stringify(personagem));
}

function animarDropFragmento(qtd) {
  const enemySprite = document.getElementById('enemySprite');
  const bagButton = document.getElementById('miniatura_inventario');

  const atualizarInventarioSeAberto = () => {
    const inventoryModal = document.getElementById('inventoryModal');
    if (inventoryModal && inventoryModal.style.display === 'block') {
      showInventory();
    }
  };

  if (!enemySprite || !bagButton) {
    adicionarFragmento(qtd);
    atualizarInventarioSeAberto();
    return;
  }

  const startRect = enemySprite.getBoundingClientRect();
  const endRect = bagButton.getBoundingClientRect();
  
  const drop = document.createElement('div');
  const fragImg = document.createElement('img');
  const textQtd = document.createElement('div');

  // Inicia GRANDE e no meio do inimigo
  drop.style.position = 'fixed';
  drop.style.left = `${startRect.left + startRect.width / 2 - 32}px`; // Centraliza o 64px
  drop.style.top = `${startRect.top + startRect.height / 2 - 32}px`;
  drop.style.width = '64px'; // Tamanho maior pra dar destaque
  drop.style.height = '64px';
  drop.style.zIndex = '9999';
  drop.style.transition = 'all 1.2s cubic-bezier(0.2, 0.8, 0.2, 1)'; // Animação mais fluida
  drop.style.pointerEvents = 'none';
  drop.style.filter = 'drop-shadow(0px 0px 10px #ffcc00)'; // Brilho amarelo

  fragImg.src = './assets/fragmento.png';
  fragImg.alt = '';
  fragImg.style.width = '100%';
  fragImg.style.height = '100%';
  fragImg.style.imageRendering = 'pixelated';
  drop.appendChild(fragImg);

  textQtd.textContent = `+${qtd}`;
  textQtd.style.position = 'absolute';
  textQtd.style.top = '-25px';
  textQtd.style.left = '50%';
  textQtd.style.transform = 'translateX(-50%)';
  textQtd.style.color = '#ffcc00';
  textQtd.style.fontWeight = 'bold';
  textQtd.style.textShadow = '2px 2px 0px #000';
  textQtd.style.fontSize = '24px';
  drop.appendChild(textQtd);
  document.body.appendChild(drop);

  // Dá um "pulinho" inicial e depois voa pra bolsa
  setTimeout(() => {
    drop.style.transform = 'scale(1.2)';
  }, 100);

  setTimeout(() => {
    drop.style.left = `${endRect.left + endRect.width / 2 - 16}px`;
    drop.style.top = `${endRect.top + endRect.height / 2 - 16}px`;
    drop.style.transform = 'scale(0.1) rotate(360deg)'; // Gira enquanto voa
    drop.style.opacity = '0';
  }, 600); // Espera meio segundo antes de voar

  setTimeout(() => {
    drop.remove();
    adicionarFragmento(qtd);
    atualizarInventarioSeAberto();
  }, 1800); // Tempo total da animação
}



const itemActions = {
battleDiskUse: function() {
  console.log("Executando ação do Disco de Batalha");
  showCreateMonsterMenu();
}
// Adicione outras ações aqui
};






function useItem(index) {
const personagemSalvo = localStorage.getItem("personagemCustomizado");
if (!personagemSalvo) return;

const personagem = JSON.parse(personagemSalvo);

if (!personagem.inventario || index >= personagem.inventario.length) {
  console.error("Índice de item inválido");
  return;
}

const item = personagem.inventario[index];

if (item.usable) {
  if (item.onUse && itemActions[item.onUse]) {
    itemActions[item.onUse](); // Executa a ação correspondente
    hideInventory();
  } else {
    console.error("Ação do item não implementada:", item.onUse);
  }
}
}





function fixDuplicateDisks() {
const personagemSalvo = localStorage.getItem("personagemCustomizado");
if (!personagemSalvo) return;

const personagem = JSON.parse(personagemSalvo);

if (personagem.inventario) {
  // Encontra o primeiro disco de batalha
  const diskIndex = personagem.inventario.findIndex(i => i.id === 'battle_disk');
  
  if (diskIndex >= 0) {
    // Mantém apenas um disco
    personagem.inventario = [
      personagem.inventario[diskIndex]
    ];
    
    // Salva de volta
    localStorage.setItem("personagemCustomizado", JSON.stringify(personagem));
    console.log("Inventário corrigido!");
  }
}
}

// Execute esta função uma vez no console do navegador:
// fixDuplicateDisks();





function createMonster(personagem) {
  const origem = personagem.origem || "Vulcão";
  const element = sortearElementoDaOrigem(origem);
  const raridade = getRaridade(element, origem);
  const bonus = BONUS_RARIDADE[raridade];
  const size = Math.floor(Math.random() * 7) + 3;

  return {
    id: Date.now().toString() + Math.floor(Math.random() * 1000),
    element,
    raridade,
    size,
    health: Math.max(1, Math.floor(size * (1 + Math.random() * 1.1) * bonus)),
    attack: Math.max(1, Math.floor(size * (1 + Math.random() * 0.4) * bonus)),
    defense: Math.max(1, Math.floor(size * (1 + Math.random() * 0.2) * bonus)),
    speed: Math.max(1, Math.floor(size * (1 + Math.random() * 0.6) * bonus)),
    name: "",
    sprite: ""
  };
}



function handleMonsterSpriteUpload() {
const fileInput = document.getElementById('monsterSpriteUpload');
const file = fileInput.files[0];

if (!file) return;

// Verifica se a imagem é 32x32
const img = new Image();
const reader = new FileReader();

reader.onload = function(e) {
  img.onload = function() {
    if (img.width !== 32 || img.height !== 32) {
      alert("Por favor, uma imagem 32x32!");
      fileInput.value = '';
      return;
    }
    
    // Se passar na verificação, atualiza o preview
    document.getElementById('monsterSpritePreview').src = e.target.result;
    currentMonster.sprite = e.target.result;
  };
  img.src = e.target.result;
};

reader.readAsDataURL(file);
}

function showCreateMonsterMenu() {
const personagemSalvo = localStorage.getItem("personagemCustomizado");
const personagem = personagemSalvo ? JSON.parse(personagemSalvo) : null;

if (!personagem) {
  console.error("Personagem não encontrado");
  return;
}

const temDisco = personagem.inventario && personagem.inventario.some(item => item.id === 'battle_disk');
if (!temDisco) {
  alert("Você não tem nenhum Disco de Batalha! Fale com o Diretor no Castelo.");
  return;
}

console.log("Armadura do personagem:", personagem.armadura); // Debug

// Esconde outros menus se necessário
hideInventory();

// Mostra o modal de criação de monstros
document.getElementById('createMonsterModal').style.display = 'block';

// Cria um novo monstro baseado na armadura
currentMonster = createMonster(personagem);
updateMonsterPreview();
}


function hideCreateMonsterMenu(){
document.getElementById('createMonsterModal').style.display = 'none';
}





function saveMonster() {
  const nameInput = document.getElementById('monsterNameInput');
  if (nameInput.value.trim() === '') {
    alert("Por favor, dê um nome ao seu monstro!");
    return;
  }

  if (!currentMonster.sprite) {
    alert("Por favor, faça upload de um sprite para seu monstro!");
    return;
  }

  const savedMonsters = localStorage.getItem('playerMonsters');
  playerMonsters = savedMonsters ? JSON.parse(savedMonsters) : [];
  currentMonster.name = nameInput.value.trim();
  playerMonsters.push(currentMonster);
  localStorage.setItem('playerMonsters', JSON.stringify(playerMonsters));

  const personagemSalvo = localStorage.getItem("personagemCustomizado");
  if (personagemSalvo) {
    const personagem = JSON.parse(personagemSalvo);
    if (personagem.inventario) {
      const discoIndex = personagem.inventario.findIndex(item => item.id === 'battle_disk');

      if (discoIndex !== -1) {
        personagem.inventario.splice(discoIndex, 1);
        localStorage.setItem("personagemCustomizado", JSON.stringify(personagem));

        const inventoryModal = document.getElementById('inventoryModal');
        if (inventoryModal && inventoryModal.style.display === 'block') {
          showInventory();
        }
      }
    }
  }

  nameInput.value = '';
  document.getElementById('monsterSpriteUpload').value = '';
  document.getElementById('monsterSpritePreview').src = '';

  hideCreateMonsterMenu();
  alert(`Monstro ${currentMonster.name} salvo com sucesso!\n(1 Disco de Batalha foi consumido)`);
}








function updateMonsterPreview() {
  if (!currentMonster) return;

  document.getElementById('monsterElementPreview').textContent = currentMonster.element;
  document.getElementById('monsterHealthPreview').textContent = currentMonster.health;
  document.getElementById('monsterSizePreview').textContent = currentMonster.size;
  document.getElementById('monsterAttackPreview').textContent = currentMonster.attack;
  document.getElementById('monsterDefensePreview').textContent = currentMonster.defense;
  document.getElementById('monsterSpeedPreview').textContent = currentMonster.speed;

  const raridadeEl = document.getElementById('monsterRarityPreview');
  if (raridadeEl) {
    const cores = { comum: '#aaa', raro: '#4af', lendario: '#fa4' };
    const labels = { comum: 'Comum', raro: '★ Raro', lendario: '★★★ Lendário' };
    raridadeEl.textContent = labels[currentMonster.raridade] || 'Comum';
    raridadeEl.style.color = cores[currentMonster.raridade] || '#aaa';
  }

  if (currentMonster.sprite) {
    document.getElementById('monsterSpritePreview').src = currentMonster.sprite;
  }
}







function loadPlayerMonsters() {
  const savedMonsters = localStorage.getItem('playerMonsters');
  if (savedMonsters) {
    playerMonsters = JSON.parse(savedMonsters);
    console.log('Monstros carregados:', playerMonsters);
  } else {
    console.log('Nenhum monstro encontrado no localStorage.');
  }
}



// Fecha o modal de monstros
function hideMonstersMenu() {
const modal = document.getElementById('monstersModal');
if (modal) modal.style.display = 'none';
}

// Fecha o modal de criação de monstros
function hideCreateMonsterMenu() {
const modal = document.getElementById('createMonsterModal');
if (modal) modal.style.display = 'none';
}

// Fecha o modal de inventário
function hideInventory() {
const modal = document.getElementById('inventoryModal');
if (modal) modal.style.display = 'none';
}

// Função genérica para fechar qualquer modal
function hideAllModals() {
hideMonstersMenu();
hideCreateMonsterMenu();
hideInventory();
}


























//ONLOAD

function migrarPersonagemAntigo(personagem) {
  if (!personagem.origem) {
    const mapaArmaduraOrigem = {
      "./sprites/fogo.png": "Vulcão",
      "./sprites/grama.png": "Pradaria",
      "./sprites/agua.png": "Oceano",
      "./sprites/ar.png": "Vale do Vento",
      "./sprites/eletrico.png": "Teslanium",
      "./sprites/sangue.png": "Yharnam"
    };
    personagem.origem = mapaArmaduraOrigem[personagem.armadura] || "Vulcão";
    const origemData = ORIGENS.find(o => o.nome === personagem.origem);
    if (origemData) personagem.armadura = origemData.armadura;
    localStorage.setItem("personagemCustomizado", JSON.stringify(personagem));
    console.log("Personagem migrado pra sistema de origem:", personagem);
  }
  return personagem;
}

window.onload = () => {
  const salvo = localStorage.getItem("personagemCustomizado");
  if (salvo) {
    let personagem = JSON.parse(salvo);
    personagem = migrarPersonagemAntigo(personagem);
    console.log("Personagem carregado:", personagem);

    loadPlayerMonsters(); // Carrega os monstros do jogador

    const container = document.getElementById("personalizacaoContainer");
    if (container) {
      container.remove();
    }

    document.getElementById("gameContent").classList.remove("hidden");

    iniciarJogo(personagem);
    gerarMiniaturaAvatar(personagem);
    mostrarIntroducaoInicial();
  }
};



















function showMonstersMenu() {
  loadPlayerMonsters();

  const personagemSalvo = localStorage.getItem("personagemCustomizado");
  const personagem = personagemSalvo ? JSON.parse(personagemSalvo) : {};

  let precisaSalvar = false;
  playerMonsters.forEach(monstro => {
    if (!monstro.id) {
      monstro.id = Date.now().toString() + Math.floor(Math.random() * 1000);
      precisaSalvar = true;
    }
  });
  if (precisaSalvar) {
    localStorage.setItem('playerMonsters', JSON.stringify(playerMonsters));
  }

  equipeAtual = Array.isArray(personagem.equipe) ? [...personagem.equipe] : [null, null, null];
  while (equipeAtual.length < 3) equipeAtual.push(null);
  equipeAtual = equipeAtual.slice(0, 3);

  const isLocked = battleState.ativa;
  const btnSalvar = document.getElementById('btnSalvarEquipe');
  if (btnSalvar) {
    btnSalvar.disabled = isLocked;
    btnSalvar.style.opacity = isLocked ? '0.5' : '1';
    btnSalvar.style.cursor = isLocked ? 'not-allowed' : 'pointer';
    btnSalvar.textContent = isLocked ? 'Bloqueado em Batalha' : 'Salvar Equipe';
  }

  const aviso = document.getElementById('avisoBatalha');
  if (aviso) aviso.style.display = isLocked ? 'block' : 'none';

  renderizarEquipe(isLocked);
  renderizarBox(isLocked);
  document.getElementById('monstersModal').style.display = 'block';
}

function renderizarEquipe(isLocked = false) {
  const container = document.getElementById('partySlots');
  if (!container) return;
  container.innerHTML = '';

  for (let i = 0; i < 3; i++) {
    const idMonstro = equipeAtual[i];
    const monstro = playerMonsters.find(m => m.id === idMonstro);
    const slot = document.createElement('div');
    slot.className = 'party-slot';
    slot.dataset.slotIndex = i;

    if (!isLocked) {
      slot.addEventListener('dragover', (event) => {
        if (battleState.ativa) return;
        event.preventDefault();
        slot.classList.add('drag-over');
      });
      slot.addEventListener('dragleave', () => slot.classList.remove('drag-over'));
      slot.addEventListener('drop', (event) => {
        event.preventDefault();
        slot.classList.remove('drag-over');
        if (battleState.ativa || !idArrastando) return;

        const destinoAtual = equipeAtual[i];
        if (dragOrigemEquipe !== null && dragOrigemEquipe !== i) {
          equipeAtual[dragOrigemEquipe] = destinoAtual;
        }
        equipeAtual[i] = idArrastando;
        dragOrigemEquipe = null;
        renderizarEquipe();
        renderizarBox();
      });
    }

    if (monstro) {
      slot.classList.add('filled');
      slot.innerHTML = `<img src="${monstro.sprite}" alt="${monstro.name}"><p>${monstro.name}</p>`;
      if (!isLocked) {
        slot.draggable = true;
        slot.addEventListener('dragstart', () => {
          idArrastando = monstro.id;
          dragOrigemEquipe = i;
        });
        slot.addEventListener('dragend', () => {
          idArrastando = null;
          dragOrigemEquipe = null;
        });
      } else {
        slot.style.cursor = 'default';
      }
      configurarHover(slot, monstro);
    } else {
      slot.innerHTML = '<span>Vazio</span>';
    }

    container.appendChild(slot);
  }
}

function renderizarBox(isLocked = false) {
  const box = document.getElementById('monstersList');
  if (!box) return;
  box.innerHTML = '';

  const naEquipe = equipeAtual.filter(id => id !== null);
  const monstrosNaBox = playerMonsters.filter(m => !naEquipe.includes(m.id));

  if (playerMonsters.length === 0) {
    box.innerHTML = '<p style="color:#888; grid-column: 1 / -1; text-align:center;">Você não tem monstros.</p>';
  } else if (monstrosNaBox.length === 0) {
    box.innerHTML = '<p style="color:#888; grid-column: 1 / -1; text-align:center;">Todos os monstros estão na equipe.</p>';
  } else {
    monstrosNaBox.forEach(monstro => {
      const el = document.createElement('div');
      el.className = 'monster-item-box';
      el.innerHTML = `<img src="${monstro.sprite}" alt="${monstro.name}"><p>${monstro.name}</p>`;
      if (!isLocked) {
        el.draggable = true;
        el.addEventListener('dragstart', () => {
          idArrastando = monstro.id;
          dragOrigemEquipe = null;
        });
        el.addEventListener('dragend', () => {
          idArrastando = null;
          dragOrigemEquipe = null;
        });
      } else {
        el.style.cursor = 'default';
      }
      configurarHover(el, monstro);
      box.appendChild(el);
    });
  }

  if (!isLocked) {
    box.ondragover = (event) => {
      if (!battleState.ativa) event.preventDefault();
    };
    box.ondrop = (event) => {
      event.preventDefault();
      if (battleState.ativa || !idArrastando) return;
      const slotIndex = equipeAtual.indexOf(idArrastando);
      if (slotIndex !== -1) {
        equipeAtual[slotIndex] = null;
        renderizarEquipe();
        renderizarBox();
      }
    };
  } else {
    box.ondragover = null;
    box.ondrop = null;
  }
}

function configurarHover(elemento, monstro) {
  elemento.addEventListener('mouseenter', () => {
    const tooltip = document.getElementById('monsterTooltip');
    if (!tooltip) return;
    const corRaridade = monstro.raridade === 'lendario' ? '#fa4' : monstro.raridade === 'raro' ? '#4af' : '#ccc';
    tooltip.innerHTML = `
      <h4 style="margin: 0 0 5px 0; color: #c8ae06;">${monstro.name}</h4>
      <div style="font-size: 12px; line-height: 1.4;">
        <b>Elemento:</b> ${monstro.element}<br>
        <b>Raridade:</b> <span style="color:${corRaridade}">${monstro.raridade || 'Comum'}</span><br>
        <hr style="border-color: #444; margin: 5px 0;">
        <b>Vida:</b> ${monstro.health}<br>
        <b>Ataque:</b> ${monstro.attack}<br>
        <b>Defesa:</b> ${monstro.defense}<br>
        <b>Velocidade:</b> ${monstro.speed}
      </div>`;
    tooltip.style.display = 'block';
  });

  elemento.addEventListener('mousemove', (event) => {
    const tooltip = document.getElementById('monsterTooltip');
    if (!tooltip) return;
    tooltip.style.left = (event.clientX + 15) + 'px';
    tooltip.style.top = (event.clientY + 15) + 'px';
  });

  elemento.addEventListener('mouseleave', () => {
    const tooltip = document.getElementById('monsterTooltip');
    if (tooltip) tooltip.style.display = 'none';
  });
}

function salvarEquipe() {
  if (battleState.ativa) {
    alert("Não é possível alterar a equipe durante uma batalha.");
    return;
  }

  const personagemSalvo = localStorage.getItem("personagemCustomizado");
  if (!personagemSalvo) return;

  const personagem = JSON.parse(personagemSalvo);
  personagem.equipe = equipeAtual;
  localStorage.setItem("personagemCustomizado", JSON.stringify(personagem));
  alert("Equipe salva com sucesso!");
}










































// GAME START
function iniciarJogo(personagem) {
  const canvas = document.getElementById('gameCanvas');
  const tileSize = 32;
  const ctx = canvas.getContext('2d');
  const dadosSalvos = carregarPosicao();
  const gameDataSalvo = JSON.parse(localStorage.getItem("gameData") || "{}") || {};
  const gameData = {
    energiaMax: 3,
    energia: Number.isInteger(gameDataSalvo.energia)
      ? Math.min(Math.max(gameDataSalvo.energia, 0), 3)
      : 3,
    dia: Number.isInteger(gameDataSalvo.dia) && gameDataSalvo.dia > 0
      ? gameDataSalvo.dia
      : 1,
    shrinesUsadas: Array.isArray(gameDataSalvo.shrinesUsadas)
      ? gameDataSalvo.shrinesUsadas
      : [],
    shrinesPosicoes: gameDataSalvo.shrinesPosicoes &&
      typeof gameDataSalvo.shrinesPosicoes === "object" &&
      !Array.isArray(gameDataSalvo.shrinesPosicoes)
      ? gameDataSalvo.shrinesPosicoes
      : {}
  };
  let mapaAtual = dadosSalvos.mapa; // Usa o mapa salvo ou 'Deserto' como padrão
  let mapaImg = new Image();
  let colisaoMapa = [];
  let npcs = [];

  function salvarGameData() {
    localStorage.setItem("gameData", JSON.stringify(gameData));
  }

  function atualizarEnergiaUI() {
    const energyStatus = document.getElementById('energy-status');
    if (energyStatus) {
      energyStatus.textContent = `Energia: ${gameData.energia}/${gameData.energiaMax} | Dia ${gameData.dia}`;
    }
  }

  atualizarEnergiaUI();


  const player = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    spriteSheet: null,
    worldX: dadosSalvos?.x || 5 * tileSize,
    worldY: dadosSalvos?.y || 5 * tileSize,
    currentFrame: 0,
    totalFrames: 5,
    animationSpeed: 5,
    direction: dadosSalvos?.direction || 'down',
    isAnimating: false,
    facingLeft: false
  };


  function addItemToInventory(item) {
    const personagemSalvo = localStorage.getItem("personagemCustomizado");
    const personagem = personagemSalvo ? JSON.parse(personagemSalvo) : {};
    
    if (!personagem.inventario) {
      personagem.inventario = [];
    }
  
    // Converter função para identificador de ação
    const itemToSave = {
      ...item,
      onUse: item.usable && item.onUse ? 'battleDiskUse' : null
    };
  
    personagem.inventario.push(itemToSave);
    localStorage.setItem("personagemCustomizado", JSON.stringify(personagem));
  }










































 function canInteractWithNPC() {
let closestNPC = null;
let minDistance = Infinity;

npcs.forEach(npc => {
  if (npc.isUsed) return;

  const dx = player.worldX - npc.worldX;
  const dy = player.worldY - npc.worldY;
  const distance = Math.sqrt(dx * dx + dy * dy);
  
  console.log(`Distância para ${npc.name}: ${distance}`); // Debug
  
  if (distance <= npc.interactionRange && distance < minDistance) {
    minDistance = distance;
    closestNPC = npc;
  }
});

console.log(closestNPC ? `NPC mais próximo: ${closestNPC.name}` : "Nenhum NPC próximo"); // Debug
return closestNPC;
}




    function showDialog(npc) {
    if (!npc) return;
  
    // Desenha a caixa de diálogo
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(50, canvas.height - 100, canvas.width - 100, 80);
    
    ctx.fillStyle = 'white';
    ctx.font = '16px MedievalSharp';
    ctx.textAlign = 'left';
    
    ctx.fillText(npc.name + ":", 70, canvas.height - 75);
    
    // LÓGICA CORRIGIDA PARA FUNÇÕES (Evita rodar 60x por segundo)
    let dialogText = "";
    if (typeof npc.dialog[npc.currentDialog] === 'function') {
      // Só executa a função se for uma fala nova
      if (npc._ultimoDialogoProcessado !== npc.currentDialog) {
        npc._textoCache = npc.dialog[npc.currentDialog].call(npc);
        npc._ultimoDialogoProcessado = npc.currentDialog;
      }
      dialogText = npc._textoCache;
    } else {
      dialogText = npc.dialog[npc.currentDialog];
    }

    ctx.fillText(dialogText, 70, canvas.height - 50);
    
    ctx.font = '12px Arial';
    ctx.fillText("Pressione ESPAÇO para continuar...", 70, canvas.height - 30);
  }

  // Função para salvar a posição do jogador
  function salvarPosicao(x, y, direction) {
    localStorage.setItem('ultimaPosicao', JSON.stringify({ 
      x, 
      y,
      direction,
      mapa: mapaAtual // Adiciona o mapa atual ao ser salvo
    }));
  }

  // Função para carregar a posição salva
  function carregarPosicao() {
    const posicaoSalva = localStorage.getItem('ultimaPosicao');
    const dadosSalvos = posicaoSalva ? JSON.parse(posicaoSalva) : null;
  
    return {
      x: dadosSalvos?.x || 16 * tileSize,
      y: dadosSalvos?.y || 20 * tileSize,
      direction: posicaoSalva ? JSON.parse(posicaoSalva).direction: 'up',
      mapa: dadosSalvos?.mapa || 'Castelo Real' // Retorna o mapa salvo ou 'Deserto' como padrão
    };
  }

  const keys = {
    ArrowUp: false,
    ArrowDown: false,
    ArrowLeft: false,
    ArrowRight: false,
    W: false,
    A: false,
    S: false,
    D: false,
    X: false
  };

  let emCutscene = false;
  let scriptAtual = null;
  let npcCutsceneAtual = null;
  let concluirDialogoCutscene = null;

  function moverPara(personagem, targetX, targetY, velocidade = 2) {
    return new Promise(resolve => {
      const mover = () => {
        if (!emCutscene) {
          resolve();
          return;
        }

        const dx = targetX - personagem.worldX;
        const dy = targetY - personagem.worldY;
        const distancia = Math.sqrt(dx * dx + dy * dy);

        if (distancia < velocidade) {
          personagem.worldX = targetX;
          personagem.worldY = targetY;
          if (personagem === player) {
            mapOffsetX = player.worldX - canvas.width / 2;
            mapOffsetY = player.worldY - canvas.height / 2;
          }
          resolve();
          return;
        }

        const deltaX = (dx / distancia) * velocidade;
        const deltaY = (dy / distancia) * velocidade;
        personagem.worldX += deltaX;
        personagem.worldY += deltaY;

        if (personagem === player) {
          mapOffsetX = player.worldX - canvas.width / 2;
          mapOffsetY = player.worldY - canvas.height / 2;
        }

        if (Math.abs(dx) > Math.abs(dy)) {
          personagem.direction = dx > 0 ? 'right' : 'left';
        } else {
          personagem.direction = dy > 0 ? 'down' : 'up';
        }

        requestAnimationFrame(mover);
      };

      mover();
    });
  }

  async function rodarCutscene(script, callbackFinal) {
    if (emCutscene) return;

    emCutscene = true;
    scriptAtual = script;
    for (const key in keys) keys[key] = false;

    for (const passo of scriptAtual) {
      if (!emCutscene) break;

      if (passo.tipo === 'esperar') {
        await new Promise(resolve => setTimeout(resolve, passo.tempo));
      } else if (passo.tipo === 'moverPlayer') {
        await moverPara(player, passo.x * tileSize, passo.y * tileSize, passo.velocidade || 2);
      } else if (passo.tipo === 'moverNPC') {
        const npcAlvo = npcs.find(npc => npc.name === passo.nome);
        if (npcAlvo) {
          await moverPara(npcAlvo, passo.x * tileSize, passo.y * tileSize, passo.velocidade || 2);
        }
      } else if (passo.tipo === 'falar') {
        npcCutsceneAtual = {
          name: passo.nome,
          isTalking: true,
          currentDialog: 0,
          dialog: [passo.texto],
          _ultimoDialogoProcessado: -1
        };

        await new Promise(resolve => {
          concluirDialogoCutscene = resolve;
        });
        npcCutsceneAtual = null;
        concluirDialogoCutscene = null;
      }
    }

    emCutscene = false;
    scriptAtual = null;
    if (callbackFinal) callbackFinal();
  }

  function resizeCanvas() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    player.x = canvas.width / 2;
    player.y = canvas.height / 2;
  }

  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  window.addEventListener('keydown', e => {
    const key = e.key.length === 1 ? e.key.toUpperCase() : e.key;

    if (keys.hasOwnProperty(key) && !isMoving && !npcs.some(npc => npc.isTalking) && !sistemaDialogo.isTalking && !emCutscene) {
        keys[key] = true;
        
        if (key === 'ArrowUp' || key === 'W') player.direction = 'up';
        else if (key === 'ArrowDown' || key === 'S') player.direction = 'down';
        else if (key === 'ArrowLeft' || key === 'A') {
            player.direction = 'left';
  
        }
        else if (key === 'ArrowRight' || key === 'D') {
            player.direction = 'right';
    
        }
        else if (key === 'X') {
            const npc = canInteractWithNPC();
            if (npc) {
                npc.isTalking = true;
                npc.currentDialog = 0;
                npc._ultimoDialogoProcessado = -1;
                return;
            }
        }
        
        tryToMove();
    } 
    else if (e.key === ' ' && !e.repeat && npcCutsceneAtual && npcCutsceneAtual.isTalking) {
        e.preventDefault();
        npcCutsceneAtual.isTalking = false;
        if (concluirDialogoCutscene) concluirDialogoCutscene();
    }
    else if ((e.key === ' ' || e.key === 'Space') && (npcs.some(npc => npc.isTalking) || sistemaDialogo.isTalking)) {
        if (sistemaDialogo.isTalking) {
            sistemaDialogo.currentDialog++;
            if (sistemaDialogo.currentDialog >= sistemaDialogo.dialog.length) {
                sistemaDialogo.isTalking = false;
            }
        } else {
            const talkingNPC = npcs.find(npc => npc.isTalking);
            if (talkingNPC) {
                talkingNPC.currentDialog++;
                if (talkingNPC.currentDialog >= talkingNPC.dialog.length) {
                    talkingNPC.isTalking = false;
                    talkingNPC.currentDialog = 0;
                    talkingNPC._ultimoDialogoProcessado = -1;
                }
            }
        }
    }
});

  window.addEventListener('keyup', e => {
    const key = e.key.length === 1 ? e.key.toUpperCase() : e.key;
    if (keys.hasOwnProperty(key)) {
      keys[key] = false;
    }
  });

  let isMoving = false;
  let moveSteps = 1;
  const stepsPerTile = 16; // Quantos passos para completar um tile (para movimento suave)
  let currentStepX = 0;
  let currentStepY = 0;

  // Carregar imagens do personagem
  if (personagem && personagem.skin && personagem.cabelo && personagem.armadura) {
    Promise.all([
      loadImage(personagem.skin),
      loadImage(personagem.armadura),
      loadImage(personagem.cabelo),
    ]).then(([skinImg, cabeloImg, armaduraImg]) => {
      // Criar sprite sheet com todas as animações
      const spriteSheet = document.createElement("canvas");
      spriteSheet.width = 32 * player.totalFrames;
      spriteSheet.height = 32 * 4; // ROWS DA IMG
      const sctx = spriteSheet.getContext("2d");
      sctx.imageSmoothingEnabled = false;
      
      // Preencher a sprite sheet com as animações
      for (let frame = 0; frame < player.totalFrames; frame++) {
        // Animação para baixo (linha 0)
        sctx.save();
        sctx.translate(frame * 32, 0);
        sctx.drawImage(skinImg, frame * 32, 0, 32, 32, 0, 0, 32, 32);
        sctx.drawImage(cabeloImg, frame * 32, 0, 32, 32, 0, 0, 32, 32);
        sctx.drawImage(armaduraImg, frame * 32, 0, 32, 32, 0, 0, 32, 32);
        sctx.restore();
        
        // Animação para direita (linha 1)
        sctx.save();
        sctx.translate(frame * 32, 32);
        sctx.drawImage(skinImg, frame * 32, 32, 32, 32, 0, 0, 32, 32);
        sctx.drawImage(cabeloImg, frame * 32, 32, 32, 32, 0, 0, 32, 32);
        sctx.drawImage(armaduraImg, frame * 32, 32, 32, 32, 0, 0, 32, 32);
        sctx.restore();
        
        // Animação para cima (linha 2)
        sctx.save();
        sctx.translate(frame * 32, 64);
        sctx.drawImage(skinImg, frame * 32, 64, 32, 32, 0, 0, 32, 32);
        sctx.drawImage(cabeloImg, frame * 32, 64, 32, 32, 0, 0, 32, 32);
        sctx.drawImage(armaduraImg, frame * 32, 64, 32, 32, 0, 0, 32, 32);
        sctx.restore();

        sctx.save();
        sctx.translate(frame * 32, 96);
        sctx.drawImage(skinImg, frame * 32, 96, 32, 32, 0, 0, 32, 32);
        sctx.drawImage(cabeloImg, frame * 32, 96, 32, 32, 0, 0, 32, 32);
        sctx.drawImage(armaduraImg, frame * 32, 96, 32, 32, 0, 0, 32, 32);
        sctx.restore();
      }

      const finalImg = new Image();
      finalImg.src = spriteSheet.toDataURL();
      player.spriteSheet = finalImg;

      finalImg.onload = () => {
        update(); 
      };
    });
  } else {
    console.warn("Dados do personagem incompletos.");
  }



  let mapOffsetX = 0;
  let mapOffsetY = 0;

































  // Estrutura de dados para múltiplos mapas
const mapas = {
"Deserto": {
  imagem: "./maps/sands.jpg",
  permiteShrine: true,
  colisao: [
    
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,0,0,0,1,1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,1,1,1,1,1,1,1,1,1,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,1,1,1,1,1,1,1,1,1,1,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,1,1,1,1,0,1,0,0,0,0,1,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,0,0,0,2,2,0,0,1,0,0,0,0,0,0,1,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,1,1,1,0,0,0,0,2,2,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,1,1,1,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,1,1,1,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,1,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,1,1,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,0,1,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,0,0,0,0,0,0,0,1,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,1,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    
  ],
  npcs: [
  
  ],
  monstrosDisponiveis: [
  
    { 
      nome: "Foguinho", 
      src: "./monstros/Little-Fire.png", 
      vida: 8, 
      ataque: 5, 
      defesa: 4, 
      velocidade: 10, 
      tamanho: 2, 
      tipo: "Fogo" 
    },
    { 
      nome: "Unima", 
      src: "./monstros/Alicorn.png", 
      vida: 15, 
      ataque: 6, 
      defesa: 2, 
      velocidade: 14, 
      tamanho: 2, 
      tipo: "Fogo" 
    }
  ],
   battleScenary: 'url(./scenary/desert-scenary.png)',




    saidas: [
      {
        x: 16,               // Posição X no mapa atual (em tiles)
        y: 5,               // Posição Y no mapa atual (em tiles)
        mapa: "Castelo Real",   // Nome do mapa de destino
        destinoX: 16,        // Posição X no novo mapa (em tiles)
        destinoY: 30,        // Posição Y no novo mapa (em tiles)
        largura: 2,         // Largura da área de transição (opcional)
        altura: 1           // Altura da área de transição (opcional)
      }
    ]

},

"Castelo Real": {
  imagem: "./maps/castle.png",
  colisao:
  [ 
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],  
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
 
  ],
  npcs: [
        {
      name: "Guarda Arthur",
      spriteSrc: "./npc/arthur.png",
      worldX: 13 * tileSize,
      worldY: 14 * tileSize,
      dialog: [
        "Olá, recruta! Vi sua apresentação no pátio, nada mal.",
        "O Diretor está no salão principal aguardando os novos Heróis.",
        "Ah, e cuidado na Pradaria ao Leste... os monstros de Grama andam em bandos."
      ]
    },
    {
      name: "Guarda Danilo",
      spriteSrc: "./npc/Pop_S.png",
      worldX: 19 * tileSize,
      worldY: 14 * tileSize,
      dialog: [
        "Han?",
        "Não acho que já te vi em algum lugar.",
        "Que tal se apresentar antes de entrar no castelo, hm?",
        "...",
        "AAAAAAAAAAAAAAA",
        `Seja bem recebido, ${estadoDoJogo.nomes.jogador}`
      ]
    },
    {
      name: "Fogueira Aconchegante",
      spriteSrc: "./npc/vei.png",
      worldX: 22 * tileSize,
      worldY: 20 * tileSize,
      dialog: [
        "Uma fogueira acesa com galhos secos. O calor é reconfortante.",
        function() {
          if (gameData.energia === gameData.energiaMax) {
            return "Você já está com a energia cheia. Vá explorar as Shrines!";
          }
          gameData.energia = gameData.energiaMax;
          gameData.dia++;
          gameData.shrinesUsadas = [];
          gameData.shrinesPosicoes = {};
          salvarGameData();
          atualizarEnergiaUI();
          return `Você dormiu perto da fogueira e acordou revigorado! (Agora é o Dia ${gameData.dia})`;
        }
      ]
    }
  ],
  saidas: [
    {
      x: 14,
      y: 31,
      mapa: "Deserto",
      destinoX: 17,
      destinoY: 6,
      largura: 6, 
    },
    {
      x: 15,
      y: 14,
      mapa: "Dentro do Castelo Real",
      destinoX: 16,
      destinoY: 25,
      largura: 4, 
    },
    {
      x: 31,
      y: 16,
      mapa: "Pradaria",
      destinoX: 1,
      destinoY: 7,
      altura: 9, 
    },
  ]
},







"Pradaria": {
  imagem: "./maps/grassland.png",
  permiteShrine: true,
  colisao:
  [ 
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,1,1,1,1,1,1,1,1,1,0,0,0,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,1,0,0,0,0,0,0,0,0,0,0,0,0,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,1,0,1,1,0,0,0,0,0,0,0,0,0,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,1,0,0,0,0,0,0,0,0,0,0,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,1,0,0,0,0,0,0,0,0,0,0,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,1,0,0,0,0,0,0,0,0,0,0,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,1,0,0,0,0,0,0,0,0,0,0,2,2,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],  
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
 
  ],
  npcs: [
  
  ],
  saidas: [
     {
      x: 0,
      y: 7,
      mapa: "Castelo Real",
      destinoX: 30,
      destinoY: 20,
      altura: 9, 
    },

  ],
  battleScenary: 'url(./scenary/forest-scenary.png)',
  monstrosDisponiveis: [
    {
    nome: "Lil tail", 
    src: "./monstros/rabinho.png", 
    vida: 20, 
    ataque: 4, 
    defesa: 4, 
    velocidade: 8, 
    tamanho: 3, 
    tipo: "Grama" 
  },
  {
    nome: "WoodRhino", 
    src: "./monstros/boizin.png", 
    vida: 30, 
    ataque: 10, 
    defesa: 6, 
    velocidade: 8, 
    tamanho: 5, 
    tipo: "Grama" 
  },
  {
    nome: "Jellyfluô", 
    src: "./monstros/FlowerGhost.png", 
    vida: 20, 
    ataque: 9, 
    defesa: 4, 
    velocidade: 8, 
    tamanho: 1, 
    tipo: "Grama" 
  },
]
},



"Dentro do Castelo Real": {
  imagem: "./maps/inside_castle.png",
  colisao:
  [ 
  [1,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],  
  [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
 
  ],
  npcs: [
        {
      name: "Diretor",
      spriteSrc: "./npc/vei.png",
      worldX: 16 * tileSize,
      worldY: 4 * tileSize,
      id: "director_first_meet",
      dialog: [
        "Ah, você finalmente chegou!",
        "Estou feliz de ver que tem diversos novatos esse ano!",
        "Se prove digno de ser o herói do nosso universo!",
        "Tome um Disco de Batalha. Você vai precisar montar uma equipe forte.",
        "Na natureza, monstros selvagens dropam Fragmentos de Disco. Junte 10 e crie novos aliados.",
        "Vá para a Pradaria ao Leste do Castelo e treine suas habilidades.",
        function() {
          const givenDisks = JSON.parse(localStorage.getItem('givenDisks')) || {};
          
          if (!givenDisks[this.id]) {
            addItemToInventory({
              id: 'battle_disk',
              name: 'Disco de Batalha',
              description: 'Permite criar e invocar monstros',
              icon: './assets/icons8-disk-48-item.png',
              usable: true,
              onUse: function() { 
                showCreateMonsterMenu();
              }
            });
            
            givenDisks[this.id] = true;
            localStorage.setItem('givenDisks', JSON.stringify(givenDisks));
            return "Você recebeu mais 1 Disco de Batalha! Use-o no Inventário quando estiver pronto.";
          }
          return "O caminho para a Pradaria fica a Leste do Castelo. Não me decepcione!";
        }
      ]
    }
  ],
  saidas: [
    {
      x: 14,
      y: 31,
      mapa: "Castelo Real",
      destinoX: 16,
      destinoY: 16,
      largura: 5, 
    }
  ]
}
};



function carregarMapa(nome) {
const dados = mapas[nome];
mapaAtual = nome;

// Carrega imagem do mapa
mapaImg.src = dados.imagem;
colisaoMapa = dados.colisao;

// Carrega os NPCs fixos
let npcsCarregados = dados.npcs.map(npc => {
  const sprite = new Image();
  sprite.src = npc.spriteSrc;
  return {
    ...npc,
    sprite,
    currentDialog: 0,
    isTalking: false,
    interactionRange: tileSize
  };
});

if (dados.permiteShrine) {
  if (!Array.isArray(gameData.shrinesUsadas)) gameData.shrinesUsadas = [];
  if (!gameData.shrinesPosicoes || typeof gameData.shrinesPosicoes !== "object" ||
      Array.isArray(gameData.shrinesPosicoes)) {
    gameData.shrinesPosicoes = {};
  }

  if (!gameData.shrinesUsadas.includes(nome)) {
    let tentativas = 0;
    let shrineGerada = false;

    const criarShrine = (posX, posY) => {
      const spriteShrine = new Image();
      spriteShrine.src = "./assets/shrine.png";
      npcsCarregados.push({
        name: "Shrine Selvagem",
        spriteSrc: "./assets/shrine.png",
        worldX: posX,
        worldY: posY,
        sprite: spriteShrine,
        currentDialog: 0,
        isTalking: false,
        isUsed: false,
        interactionRange: tileSize,
        dialog: [
          "Um totem antigo pulsa com uma energia selvagem. O ar ao seu redor parece pesado...",
          function() {
            if (gameData.energia <= 0) {
              return "A energia da Shrine é forte, mas você está exausto demais para lutar. Descanse na fogueira.";
            }

            this.isUsed = true;
            this.isTalking = false;
            if (!gameData.shrinesUsadas.includes(nome)) {
              gameData.shrinesUsadas.push(nome);
            }
            gameData.energia--;
            salvarGameData();
            atualizarEnergiaUI();
            setTimeout(() => iniciarBatalha(true), 1000);
            return "Ao tocar no totem, a energia se condensa em um Monstro Alpha! Prepare-se!";
          }
        ]
      });
    };

    const posicaoSalva = gameData.shrinesPosicoes[nome];
    if (posicaoSalva && Number.isFinite(posicaoSalva.worldX) &&
        Number.isFinite(posicaoSalva.worldY)) {
      criarShrine(posicaoSalva.worldX, posicaoSalva.worldY);
      shrineGerada = true;
    }

    while (!shrineGerada && tentativas < 500) {
      const randomRow = Math.floor(Math.random() * colisaoMapa.length);
      const randomCol = Math.floor(Math.random() * colisaoMapa[0].length);
      const isChao = colisaoMapa[randomRow] &&
        (colisaoMapa[randomRow][randomCol] === 0 || colisaoMapa[randomRow][randomCol] === 2);
      const longeDaBorda = randomRow > 2 && randomCol > 2 &&
        randomRow < colisaoMapa.length - 3 &&
        randomCol < colisaoMapa[0].length - 3;

      if (isChao && longeDaBorda) {
        const posX = randomCol * tileSize;
        const posY = randomRow * tileSize;
        const localOcupado = npcsCarregados.some(npc =>
          Math.abs(npc.worldX - posX) < tileSize * 2 &&
          Math.abs(npc.worldY - posY) < tileSize * 2
        );
        const longeDoPlayer = Math.sqrt(
          Math.pow(player.worldX - posX, 2) + Math.pow(player.worldY - posY, 2)
        ) > tileSize * 4;

        if (!localOcupado && longeDoPlayer) {
          criarShrine(posX, posY);
          gameData.shrinesPosicoes[nome] = { worldX: posX, worldY: posY };
          salvarGameData();
          shrineGerada = true;
        }
      }
      tentativas++;
    }
  } else {
    console.log(`A Shrine de ${nome} já foi usada hoje. Volte após dormir.`);
  }
}

npcs = npcsCarregados;

mapaImg.onload = () => {
  mapOffsetX = player.worldX - canvas.width / 2;
  mapOffsetY = player.worldY - canvas.height / 2;
};

if (nome === "Castelo Real" && !localStorage.getItem('viuCutsceneGuarda')) {
  const iniciarCutsceneGuarda = () => {
    if (mapaAtual !== nome || localStorage.getItem('viuCutsceneGuarda')) return;
    if (sistemaDialogo.isTalking || npcs.some(npc => npc.isTalking)) {
      setTimeout(iniciarCutsceneGuarda, 500);
      return;
    }

    rodarCutscene([
      { tipo: 'moverNPC', nome: 'Guarda Arthur', x: 16, y: 15, velocidade: 3 },
      { tipo: 'esperar', tempo: 500 },
      { tipo: 'falar', nome: 'Guarda Arthur', texto: 'Espere aí, recruta! O Diretor quer falar com você imediatamente.' },
      { tipo: 'moverNPC', nome: 'Guarda Arthur', x: 13, y: 14, velocidade: 2 }
    ], () => {
      localStorage.setItem('viuCutsceneGuarda', 'true');
      console.log("Cutscene finalizada!");
    });
  };

  setTimeout(iniciarCutsceneGuarda, 1500);
}
}

// Chamada inicial
carregarMapa(mapaAtual);


function trocarMapa(novoMapa, novaX, novaY, nomeDoMapa) {
const transition = document.getElementById('mapTransition');
const mapName = document.getElementById('mapName');

// Define o nome do mapa na plaquinha
mapName.textContent = nomeDoMapa || novoMapa;

// Inicia o fade-out (escurecendo)
transition.classList.add('active');
transition.classList.add('showName');

setTimeout(() => {
  // Troca o mapa
  salvarPosicao(player.worldX, player.worldY, player.direction);
  player.worldX = novaX;
  player.worldY = novaY;
  carregarMapa(novoMapa);
  mapOffsetX = player.worldX - canvas.width / 2;
  mapOffsetY = player.worldY - canvas.height / 2;
  mapaAtual = novoMapa;

  // Espera um pouco e faz fade-in (clareando)
  setTimeout(() => {
    transition.classList.remove('active');
    transition.classList.remove('showName');
  }, 500); // Tempo de escuro antes de clarear

  

}, 500); // Tempo de escurecimento
}



function verificarTransicoesDeMapa() {
const tileX = Math.floor(player.worldX / tileSize);
const tileY = Math.floor(player.worldY / tileSize);

// Verifica todas as saídas do mapa atual
for (const saida of mapas[mapaAtual].saidas) {
  const dentroDaAreaX = tileX >= saida.x && tileX < saida.x + (saida.largura || 1);
  const dentroDaAreaY = tileY >= saida.y && tileY < saida.y + (saida.altura || 1);
  
  if (dentroDaAreaX && dentroDaAreaY) {
    trocarMapa(saida.mapa, saida.destinoX * tileSize, saida.destinoY * tileSize);
    return true; // Transição ocorreu
  }
}
return false; // Nenhuma transição
}











































// ENCONTRO


function verificarEncontro() {
  if (battleState.ativa) return; // Não verifica encontros se a batalha estiver ativa
  

  const col = Math.floor(player.worldX / tileSize);
  const row = Math.floor(player.worldY / tileSize);

  if (colisaoMapa[row] && colisaoMapa[row][col] === 2) { // Verifica se o tile é válido
    const chance = Math.random();
    if (chance <= 0.7) { // 70% de chance
      iniciarBatalha();
    }
  }
}


let encontroInterval;

function iniciarVerificacaoDeEncontro() {
  if (encontroInterval) clearInterval(encontroInterval);

  encontroInterval = setInterval(() => {
    verificarEncontro();
  }, 4000); // Verifica a cada 4 segundos
}

function pararVerificacaoDeEncontro() {
  if (encontroInterval) clearInterval(encontroInterval);
}

// Inicia a verificação ao parar em uma área de encontro
window.addEventListener('keyup', () => {
  const col = Math.floor(player.worldX / tileSize);
  const row = Math.floor(player.worldY / tileSize);

  if (colisaoMapa[row] && colisaoMapa[row][col] === 2 && !battleState.ativa) {
    iniciarVerificacaoDeEncontro();
  } else {
    pararVerificacaoDeEncontro();
  }
});



function fadeIn(callback) {
  const transition = document.getElementById('screenTransition');
  transition.classList.add('active');
  setTimeout(() => {
      if (callback) callback();
  }, 1000); // tempo do fadeIn (igual ao transition do CSS)
}

function fadeOut(callback) {
  const transition = document.getElementById('screenTransition');
  transition.classList.remove('active');
  setTimeout(() => {
      if (callback) callback();
  }, 1000);
}








//BATALHA


function iniciarBatalha(isShrine = false) {
  if (battleState.ativa) return;

  loadPlayerMonsters();
  const personagemSalvo = localStorage.getItem("personagemCustomizado");
  const personagem = personagemSalvo ? JSON.parse(personagemSalvo) : {};
  const idsValidos = Array.isArray(personagem.equipe)
    ? personagem.equipe.filter(id => id !== null && id !== undefined)
    : [];
  let equipe = idsValidos
    .map(id => playerMonsters.find(monstro => monstro.id === id))
    .filter(monstro => monstro !== undefined);

  if (equipe.length === 0 && playerMonsters.length > 0) {
    equipe = [playerMonsters[0]];
  }

  if (equipe.length === 0) {
    alert("Você não tem monstros para lutar!");
    return;
  }

  const monstros = mapas[mapaAtual].monstrosDisponiveis ||
    (isShrine ? mapas["Pradaria"].monstrosDisponiveis : null);
  if (!monstros || monstros.length === 0) {
    console.error("Nenhum monstro disponível neste mapa.");
    return;
  }

  battleState.equipe = equipe;
  battleState.indiceAtual = 0;
  battleState.ativa = true;
  battleState.isShrineBattle = isShrine;
  battleState.turnoJogador = true;
  battleState.carregandoAtaque = false;
  battleState.carregandoAtaqueInimigo = false;
  document.getElementById('attackAura').style.display = 'none';
  document.getElementById('enemyAttackAura').style.display = 'none';
  pararVerificacaoDeEncontro();

  fadeIn(() => {
    const cenarioAtual = mapas[mapaAtual].battleScenary || 'url(imagens/cenarios/default_battle.jpg)';
    battleUI.style.backgroundImage = cenarioAtual;
    battleUI.style.backgroundSize = 'cover';
    battleUI.style.backgroundPosition = 'center';
    battleUI.style.backgroundRepeat = 'no-repeat';
    battleUI.style.display = 'block';

    const btnAttack = document.getElementById('btn-attack');
    const btnHeavy = document.getElementById('btn-heavy');
    const btnDefend = document.getElementById('btn-defend');
    const btnFlee = document.getElementById('btn-flee');

    if (!btnAttack || !btnHeavy || !btnDefend || !btnFlee) {
      console.error("Um ou mais botões de batalha não foram encontrados no DOM.");
      battleState.ativa = false;
      fadeOut();
      return;
    }

    btnAttack.onclick = playerAttack;
    btnHeavy.onclick = playerHeavyAttack;
    btnDefend.onclick = playerDefend;
    btnFlee.onclick = playerFlee;
    battleUI.classList.add('show');

    const templateMonstroSelvagem = monstros[Math.floor(Math.random() * monstros.length)];
    const multiplicadorAlpha = isShrine ? 1.5 : 1;
    const monstroSelvagem = {
      ...templateMonstroSelvagem,
      nome: isShrine ? `Alpha ${templateMonstroSelvagem.nome}` : templateMonstroSelvagem.nome,
      vida: Math.floor(templateMonstroSelvagem.vida * multiplicadorAlpha),
      ataque: Math.floor(templateMonstroSelvagem.ataque * multiplicadorAlpha),
      defesa: Math.floor(templateMonstroSelvagem.defesa * multiplicadorAlpha),
      velocidade: Math.floor(templateMonstroSelvagem.velocidade * multiplicadorAlpha)
    };
    monstroSelvagem.vidaMaxima = monstroSelvagem.vida;
    const primeiroMonstro = battleState.equipe[0];
    const playerMonster = {
      ...primeiroMonstro,
      health: primeiroMonstro.health,
      vidaMaxima: primeiroMonstro.health
    };

    battleState.monstroSelvagem = { ...monstroSelvagem };
    battleState.playerMonster = { ...playerMonster };

    document.getElementById('battleUI').style.display = 'block';
    const canvas = document.getElementById('gameCanvas');
    if (canvas) canvas.style.display = 'none';

    document.getElementById('enemyName').textContent = monstroSelvagem.nome;
    document.getElementById('enemySprite').src = monstroSelvagem.src;
    document.getElementById('enemyHealth').style.width = "100%";
    document.getElementById('enemyHealthText').textContent = `${monstroSelvagem.vida.toFixed(0)} / ${monstroSelvagem.vida}`;
    document.getElementById('playerMonsterName').textContent = battleState.playerMonster.name;
    document.getElementById('playerSprite').src = battleState.playerMonster.sprite;
    document.getElementById('playerHealth').style.width = "100%";
    document.getElementById('playerHealthText').textContent = `${battleState.playerMonster.health.toFixed(0)} / ${battleState.playerMonster.vidaMaxima}`;
    showBattleMessage(isShrine
      ? `O Monstro ${monstroSelvagem.nome} apareceu!`
      : `Você encontrou um ${battleState.monstroSelvagem.nome} na natureza!`);

    if (battleState.playerMonster.speed >= battleState.monstroSelvagem.velocidade) {
      battleState.turnoJogador = true;
      showBattleMessage(`O monstrinho ${battleState.playerMonster.name} começou a batalha!`);
    } else {
      battleState.turnoJogador = false;
      showBattleMessage(`O monstrinho ${battleState.monstroSelvagem.nome} começou a batalha!`);
      setTimeout(enemyTurn, 1500);
    }

    atualizarEstadoDosBotoes();
    atualizarInterfaceBatalha();
    fadeOut();
  });
}













function calcularMultiplicadorDeTipo(tipoAtacante, tipoDefensor) {
  const tabelaDeTipos = {
    Fogo:    {Grama: 2,Rocha: 1,Opala: 0.5, Fogo: 1, Titanio: 2, Solar: 0.5, Agua: 0.5, Coral: 0.5, Permafrost: 0.5, Eletrico: 1,Cristal:0.5, Dravita: 0.5, Ar: 2, Luz: 1, Materia: 1, Sangue: 1, Trevas: 1, Lua: 0.5},
    Titanio: {Grama: 1,Rocha: 2,Opala: 1, Fogo: 1, Titanio: 1, Solar: 0.5, Agua: 1, Coral: 1, Permafrost: 0.5, Eletrico: 1,Cristal: 1,Dravita: 0.5, Luz: 1, Materia: 1, Sangue: 1, Trevas: 1, Lua: 0.5},
    Grama:    {Grama: 1,Rocha: 1,Opala: 1, Fogo: 0.5, Titanio: 1, Solar: 0.5, Agua: 2, Coral: 1, Permafrost: 0.5, Eletrico: 1,Cristal: 1, Dravita: 0.5, Ar: 0.5, Luz: 1,  Materia: 1, Sangue: 0.5, Trevas: 1, Lua: 0.5},
    Rocha: {Grama: 1,Rocha: 1,Opala: 1, Fogo: 1, Titanio: 0.5, Solar: 0.5, Agua: 1, Coral: 0.5, Permafrost: 0.5, Eletrico: 2,Cristal: 1, Dravita: 0.5, Ar: 1, Luz: 1,  Materia: 1, Sangue: 1, Trevas: 2, Lua: 0.5},
    Agua:    { Grama: 0.5,Rocha: 1,Opala: 0.5, Fogo: 2, Titanio: 1, Solar: 0.5, Agua: 1, Coral: 1, Permafrost: 0.5, Eletrico: 0.5,Cristal: 1, Dravita: 0.5, Ar: 1, Luz: 1,  Materia: 0.5, Sangue: 2, Trevas: 1, Lua: 0.5 },
    Coral: {Grama: 1,Rocha: 2,Opala: 0.5, Fogo: 2, Titanio: 1, Solar: 0.5, Agua: 1, Coral: 1, Permafrost: 0.5, Eletrico: 1,Cristal:0.5, Dravita: 0.5, Ar: 1, Luz: 1,  Materia: 0.5, Sangue: 0.5, Trevas: 1, Lua: 0.5},
    Ar:         {Grama: 2,Rocha: 1,Opala: 0.5, Fogo: 0.5, Titanio: 1, Solar: 0.5, Agua: 1, Coral: 1, Permafrost: 0.5, Eletrico: 0.5,Cristal: 2, Dravita: 0.5, Ar: 1, Luz: 1,  Materia: 0.5, Sangue: 1, Trevas: 1, Lua: 0.5 },
    Luz: {Grama: 1,Rocha: 1,Opala: 0.5, Fogo: 1, Titanio: 1, Solar: 0.5, Agua: 1, Coral: 1, Permafrost: 0.5, Eletrico: 1,Cristal: 1, Dravita: 0.5, Ar: 1, Luz: 1,  Materia: 0.5, Sangue: 1, Trevas: 2, Lua: 0.5},
    Eletrico: {Grama: 1,Rocha: 0, Opala: 0.5, Fogo: 1, Titanio: 1, Solar: 0.5, Agua: 2, Coral: 1, Permafrost: 0.5, Eletrico: 1,Cristal: 1, Dravita: 0.5, Ar: 2, Luz: 1,  Materia: 0.5, Sangue: 1, Trevas: 1, Lua: 0.5},
    Cristal: {Grama: 0.5, Rocha: 1,Opala: 0.5, Fogo: 2, Titanio: 0.5, Solar: 0.5, Agua: 1, Coral: 2, Permafrost: 0.5, Eletrico: 1,Cristal: 1, Dravita: 0.5, Ar: 0.5, Luz: 1,  Materia: 0.5, Sangue: 1, Trevas: 1, Lua: 0.5},
    Sangue: {Grama: 2,Rocha: 1,Opala: 0.5, Fogo: 1, Titanio: 1, Solar: 0.5, Agua: 0.5, Coral: 2, Permafrost: 0.5, Eletrico: 1,Cristal: 1, Dravita: 0.5, Ar: 1, Luz: 1,  Materia: 0.5, Sangue: 1, Trevas: 1, Lua: 0.5},
    Trevas: {Grama: 1,Rocha: 0.,Opala: 0.5,Fogo: 1, Titanio: 1, Solar: 0.5, Agua: 1, Coral: 1, Permafrost: 0.5, Eletrico: 1,Cristal: 1, Dravita: 0.5, Ar: 1, Luz: 2,  Materia: 0.5, Sangue: 1, Trevas: 1, Lua: 0.5},
    Opala: {Grama: 2,Rocha: 2,Opala: 1,Fogo: 2,Titanio: 2, Solar: 0.5, Agua: 2, Coral: 2, Permafrost: 2, Eletrico: 2,Cristal: 2, Dravita: 1, Ar: 2, Luz: 2,  Materia: 1, Sangue: 2, Trevas: 2, Lua: 1},
    Solar: {Grama: 2,Rocha: 2,Opala: 2,Fogo: 2,Titanio: 2, Solar: 1, Agua: 2, Coral: 2, Permafrost: 0.5, Eletrico: 2,Cristal: 2, Dravita: 1, Ar: 2, Luz: 2,  Materia: 1, Sangue: 2, Trevas: 2, Lua: 2},
    Permafrost: {Grama: 2,Rocha: 2,Opala: 0.5,Fogo: 2, Titanio: 2, Solar: 2, Agua: 2, Coral: 2, Permafrost: 1, Eletrico: 2,Cristal: 2, Dravita: 0.5, Ar: 2, Luz: 2,  Materia: 1, Sangue: 2, Trevas: 2, Lua: 1},
    Dravita:{Grama: 2,Rocha: 2,Opala: 1,Fogo: 2, Titanio: 2, Solar: 1, Agua: 2, Coral: 2, Permafrost: 2, Eletrico: 2,Cristal: 2, Dravita: 1, Ar: 2, Luz: 2,  Materia: 1, Sangue: 2, Trevas: 2, Lua: 1},
    Materia:{Grama: 2,Rocha: 2,Opala: 1,Fogo: 2, Titanio: 2, Solar: 1, Agua: 2, Coral: 2, Permafrost: 1, Eletrico: 2,Cristal: 2, Dravita: 1, Ar: 2, Luz: 2,  Materia: 1, Sangue: 2, Trevas: 2, Lua: 1},
    Lua:{Grama: 2,Rocha: 2,Opala: 1,Fogo: 2, Titanio: 2, Solar: 1, Agua: 2, Coral: 2, Permafrost: 0.5, Eletrico: 2,Cristal: 2, Dravita: 1, Ar: 2, Luz: 2,  Materia: 1, Sangue: 2, Trevas: 2, Lua: 1},

                            };

  // Retorna o multiplicador ou 1 se o tipo não estiver na tabela
  return tabelaDeTipos[tipoAtacante]?.[tipoDefensor] || 1;
}




function showBattleMessage(message) {
  const messageElement = document.getElementById('battleMessage');
  if (messageElement) {
    messageElement.textContent = message;
    messageElement.style.animation = 'none'; // Reseta animação
    messageElement.offsetWidth; // Força o reflow
    messageElement.style.animation = 'fadeIn 0.5s'; // Adiciona animação de fade-in
  }
}

function mostrarAuraDeAtaque(tipo) {
  const aura = document.getElementById('attackAura');
  if (!aura) return;
  aura.style.display = 'block';
  aura.className = 'aura';
  aura.classList.add(`aura-${tipo.toLowerCase()}`);
}





function atualizarEstadoDosBotoes() {
  const btnAttack = document.getElementById('btn-attack');
  const btnHeavy = document.getElementById('btn-heavy');
  const btnDefend = document.getElementById('btn-defend');
  const btnFlee = document.getElementById('btn-flee');

  const habilitar = battleState.turnoJogador; 

  if (btnAttack) btnAttack.disabled = !habilitar;
  if (btnHeavy) btnHeavy.disabled = !habilitar;
  if (btnDefend) btnDefend.disabled = !habilitar;
  if (btnFlee) btnFlee.disabled = !habilitar;
}










//TURNOS DO JOGADOR

function playerAttack() {
  const { monstroSelvagem, playerMonster } = battleState;

// ANIMAÇÃO
  function animarAtaquePlayer() {
  const playerSprite = document.getElementById('playerSprite');
  playerSprite.classList.add('attacking');
  setTimeout(() => playerSprite.classList.remove('attacking'), 400);
}

function animarDanoInimigo() {
  const enemySprite = document.getElementById('enemySprite');
  enemySprite.classList.add('hit');
  setTimeout(() => enemySprite.classList.remove('hit'), 400);
}



  if (!monstroSelvagem || !playerMonster) {
    console.error("Monstro selvagem ou monstro do jogador não definido.");
    return;
  }

  cancelarAtaqueCarregado();
  animarAtaquePlayer(); // Animação do ataque do player

  setTimeout(() => {
    animarDanoInimigo(); // Animação do inimigo levando dano

    const isCritical = Math.random() <= 0.05;

    // Cálculo básico de ataque
    let ataqueBase = Math.max(0, battleState.playerMonster.attack - battleState.monstroSelvagem.defesa);

    // Multiplicador de tipo (super efetivo ou não)
    const tipoMultiplicador = calcularMultiplicadorDeTipo(battleState.playerMonster.element, battleState.monstroSelvagem.tipo);

    // Cálculo do dano final
    let dano = ataqueBase * tipoMultiplicador;

    // Aplica crítico, se ocorrer
    if (isCritical) {
      dano *= 2;
      showBattleMessage(`ATAQUE CRÍTICO! ${battleState.playerMonster.name} causou o dobro de dano!`);
    }

    // Reduz a vida do monstro selvagem
    battleState.monstroSelvagem.vida = Math.max(0, battleState.monstroSelvagem.vida - dano);
    showBattleMessage(`${battleState.playerMonster.name} atacou e causou ${dano.toFixed(0)} de dano!`);
    console.log(`${battleState.playerMonster.name} atacou! Causou ${dano.toFixed(0)} de dano!`);
    console.log("Vida do monstro selvagem após ataque:", battleState.monstroSelvagem.vida);

    // Atualiza a interface de batalha
    atualizarInterfaceBatalha();

    // Verifica se o monstro selvagem foi derrotado
    if (battleState.monstroSelvagem.vida <= 0) {
      encerrarBatalha(true);
    } else {
      battleState.turnoJogador = false;
      atualizarEstadoDosBotoes(); // Desativa os botões para o jogador
      setTimeout(enemyTurn, 1500);
    }
  }, 200); // Tempo igual à duração da animação
}

function playerDefend() {
  const { playerMonster } = battleState;

  if (!playerMonster) return;

  cancelarAtaqueCarregado();

  // Aumenta a vida do monstro do jogador com base na defesa
  const vidaAdicional = battleState.playerMonster.defense;
  battleState.playerMonster.health = Math.min(battleState.playerMonster.health + vidaAdicional, battleState.playerMonster.vidaMaxima);

  showBattleMessage(`${battleState.playerMonster.name} usou defesa! Ganhou ${vidaAdicional} de vida.`);


  // Atualiza a interface de batalha
  atualizarInterfaceBatalha();

  // Perde o turno
  battleState.turnoJogador = false;

  // Passa para o turno do inimigo após 1,5 segundos

  battleState.turnoJogador = false;
  atualizarEstadoDosBotoes(); 
  setTimeout(enemyTurn, 1500);
}

function playerFlee() {
  cancelarAtaqueCarregado();

  if (Math.random() < 0.3) {
    encerrarBatalha(false,true);
  } else {
    showBattleMessage("Fuga falhou! O inimigo aproveitou a chance.");
    battleState.turnoJogador = false;
    atualizarEstadoDosBotoes();
    enemyBasicAttack(1);
  }
}

function cancelarAtaqueCarregado() {
  if (!battleState.carregandoAtaque) return;

  battleState.carregandoAtaque = false;
  const aura = document.getElementById('attackAura');
  if (aura) aura.style.display = 'none';
  atualizarInterfaceBatalha();
}



function playerHeavyAttack() {
  const { playerMonster } = battleState;
  if (!playerMonster || !battleState.monstroSelvagem) return;

  if (battleState.carregandoAtaque) {
    // Executa o ataque carregado
    const { monstroSelvagem } = battleState;
    const isCritical = Math.random() <= 0.8; // 80% chance
    
    let dano = Math.max(1, Math.ceil(battleState.playerMonster.attack - battleState.monstroSelvagem.defesa)*1.2);
    
    if (isCritical) {
      dano *= 2;
      showBattleMessage("Ataque crítico devastador!");
    }
    
    battleState.monstroSelvagem.vida = Math.max(0, Math.ceil(battleState.monstroSelvagem.vida - dano));
    showBattleMessage(`${playerMonster.name} desferiu um ataque carregado! ${dano.toFixed(0)} de dano!`);
    
    battleState.carregandoAtaque = false;

    const aura = document.getElementById('attackAura');
      aura.style.display = 'none';
    
    if (battleState.monstroSelvagem.vida <= 0) {
      atualizarInterfaceBatalha();
      encerrarBatalha(true);
    } else {
      battleState.turnoJogador = false;
      atualizarEstadoDosBotoes(); // Desativa os botões para o jogador
      atualizarInterfaceBatalha();
      setTimeout(enemyTurn, 1500);
    }
  } else {
    // Prepara o ataque
    battleState.carregandoAtaque = true;
    showBattleMessage(`${battleState.playerMonster.name} está preparando um ataque carregado...`);
    atualizarInterfaceBatalha();
    battleState.turnoJogador = false;
    atualizarEstadoDosBotoes(); // Desativa os botões para o jogador
    mostrarAuraDeAtaque(battleState.playerMonster.element);
    setTimeout(enemyTurn, 1500);
  }
}






























//TURNO DO INIMIGO

function enemyTurn() {
  const { monstroSelvagem, playerMonster } = battleState;
  if (!monstroSelvagem || !playerMonster) return;

  if (battleState.carregandoAtaqueInimigo) {
    enemyHeavyAttack();
    atualizarEstadoDosBotoes();
    atualizarInterfaceBatalha();
    return;
  }

  const acoes = ["ataque", "ataquePesado", "defesa"];
  const acaoEscolhida = acoes[Math.floor(Math.random() * acoes.length)];

  switch (acaoEscolhida) {
    case "ataque":       enemyBasicAttack(); break;
    case "ataquePesado": enemyHeavyAttack(); break;
    case "defesa":       enemyDefend();      break;
  }
 
  atualizarEstadoDosBotoes();
  atualizarInterfaceBatalha(); // Atualiza a interface após o turno do inimigo
}


function tentarTrocarMonstro() {
  if (battleState.indiceAtual + 1 >= battleState.equipe.length) {
    showBattleMessage("Todos os seus monstros desmaiaram... Você perdeu!");
    setTimeout(() => encerrarBatalha(false), 2000);
    return;
  }

  battleState.indiceAtual++;
  const proxMonstroTemplate = battleState.equipe[battleState.indiceAtual];
  battleState.playerMonster = {
    ...proxMonstroTemplate,
    health: proxMonstroTemplate.health,
    vidaMaxima: proxMonstroTemplate.health
  };
  battleState.carregandoAtaque = false;

  const attackAura = document.getElementById('attackAura');
  if (attackAura) attackAura.style.display = 'none';
  document.getElementById('playerMonsterName').textContent = battleState.playerMonster.name;
  document.getElementById('playerSprite').src = battleState.playerMonster.sprite;

  atualizarInterfaceBatalha();
  showBattleMessage(`${proxMonstroTemplate.name} entrou na batalha!`);
  setTimeout(() => {
    if (!battleState.ativa) return;
    battleState.turnoJogador = true;
    atualizarEstadoDosBotoes();
  }, 1500);
}


function enemyBasicAttack(danoMinimo = 0) {
  const { monstroSelvagem, playerMonster } = battleState;

  function animarAtaqueInimigo() {
  const enemySprite = document.getElementById('enemySprite');
  enemySprite.classList.add('attacking');
  setTimeout(() => enemySprite.classList.remove('attacking'), 400);
}

function animarDanoPlayer() {
  const enemySprite = document.getElementById('playerSprite');
  enemySprite.classList.add('hit');
  setTimeout(() => enemySprite.classList.remove('hit'), 400);
}

  animarAtaqueInimigo(); // anima o inimigo atacando

  setTimeout(() => {
    animarDanoPlayer(); // anima o player levando dano

    const dano = Math.max(danoMinimo, battleState.monstroSelvagem.ataque - battleState.playerMonster.defense);
    battleState.playerMonster.health = Math.max(0, battleState.playerMonster.health - dano);

    showBattleMessage(`${battleState.monstroSelvagem.nome} usou ataque básico! Causou ${dano.toFixed(0)} de dano.`);
    atualizarInterfaceBatalha();

    if (battleState.playerMonster.health <= 0) {
      console.log(`${battleState.playerMonster.name} desmaiou!`);
      battleState.turnoJogador = false;
      tentarTrocarMonstro();
    } else {
      battleState.turnoJogador = true;
      atualizarEstadoDosBotoes();
    }
  }, 200);
}

function mostrarAuraDeAtaqueInimigo(tipo) {
  const aura = document.getElementById('enemyAttackAura');
  if (!aura) return;
  aura.style.display = 'block';
  aura.className = 'aura';
  const tipoNormalizado = tipo.toLowerCase();
  aura.classList.add(`aura-${tipoNormalizado}`);
}

function enemyHeavyAttack() {
  const { monstroSelvagem, playerMonster } = battleState;

  if (battleState.carregandoAtaqueInimigo) {
    // Executa o ataque carregado
    const isCritical = Math.random() <= 0.8; // 80% de chance de crítico

    let dano = Math.max(1, battleState.monstroSelvagem.ataque * 1.5 - battleState.playerMonster.defense);

    if (isCritical) {
      dano *= 2;
      console.log("Ataque crítico devastador do inimigo!");
      showBattleMessage(`${battleState.monstroSelvagem.nome} desferiu um ataque crítico devastador!`);
    }

    

    battleState.playerMonster.health = Math.max(0, battleState.playerMonster.health - dano);
    console.log(`${battleState.monstroSelvagem.nome} desferiu um ataque carregado! Causou ${dano} de dano.`);
    showBattleMessage(`${battleState.monstroSelvagem.nome} desferiu um ataque carregado! Causou ${dano.toFixed(0)} de dano.`);

    battleState.carregandoAtaqueInimigo = false;

    const aura = document.getElementById('enemyAttackAura');
if (aura) aura.style.display = 'none';

    atualizarInterfaceBatalha();

    if (battleState.playerMonster.health <= 0) {
      console.log(`${battleState.playerMonster.name} desmaiou!`);
      battleState.turnoJogador = false;
      tentarTrocarMonstro();
    } else {
      battleState.turnoJogador = true;
      atualizarEstadoDosBotoes();
    }
  } else {
  battleState.carregandoAtaqueInimigo = true;
  showBattleMessage(`${monstroSelvagem.nome} está preparando um ataque carregado...`);
  mostrarAuraDeAtaqueInimigo(monstroSelvagem.tipo);
  battleState.turnoJogador = true;
  atualizarEstadoDosBotoes();
}
}

function enemyDefend() {
  const { monstroSelvagem } = battleState;

  const vidaAdicional = monstroSelvagem.defesa;
  monstroSelvagem.vida = Math.min(monstroSelvagem.vida + vidaAdicional, monstroSelvagem.vidaMaxima);

  showBattleMessage(`${monstroSelvagem.nome} usou defesa! Ganhou ${vidaAdicional} de vida.`);
  atualizarInterfaceBatalha();

  battleState.turnoJogador = true;
  atualizarEstadoDosBotoes();
}



























function fadeInLento(callback) {
  const transition = document.getElementById('screenTransition');
  transition.style.transition = 'opacity 2s ease'; // Tempo maior aqui
  transition.classList.add('active');
  setTimeout(() => {
      transition.style.transition = 'opacity 1s ease'; // Volta ao normal para os próximos
      if (callback) callback();
  }, 2000); // Duração do fadeIn maior
}




function encerrarBatalha(vitoria, fuga = false) {
  battleState.ativa = false;
  battleState.turnoJogador = false;
  battleState.carregandoAtaqueInimigo = false;
  battleState.carregandoAtaque = false;
  document.getElementById('attackAura').style.display = 'none';
  document.getElementById('enemyAttackAura').style.display = 'none';

  atualizarEstadoDosBotoes();

  const btnAttack = document.getElementById('btn-attack');
  const btnHeavy = document.getElementById('btn-heavy');
  const btnDefend = document.getElementById('btn-defend');
  const btnFlee = document.getElementById('btn-flee');

  // Remove listeners antigos (importante! se não, acumulam)
  btnAttack.onclick = null;
  btnHeavy.onclick = null;
  btnDefend.onclick = null;
  btnFlee.onclick = null;

  if (vitoria) {
    showBattleMessage("Vitória!");

    if (battleState.isShrineBattle) {
      const qtdDiscos = Math.floor(Math.random() * 4) + 1;
      for (let i = 0; i < qtdDiscos; i++) {
        addItemToInventory({
          id: 'battle_disk',
          name: 'Disco de Batalha',
          description: 'Permite criar e invocar monstros',
          icon: './assets/icons8-disk-48-item.png',
          usable: true,
          onUse: 'battleDiskUse'
        });
      }
      showBattleMessage(`A Shrine se desfez e dropou ${qtdDiscos} Discos de Batalha!`);
    } else if (Math.random() < 0.50) {
      const qtdDrop = Math.floor(Math.random() * 3) + 1;
      setTimeout(() => animarDropFragmento(qtdDrop), 500);
    }

    playerMonsters.forEach(monstro => {
      monstro.health = monstro.vidaMaxima || monstro.health;
    });
    localStorage.setItem('playerMonsters', JSON.stringify(playerMonsters));
  } else if (fuga) {
    showBattleMessage("Você fugiu da batalha...");
  } else {
    showBattleMessage("Você perdeu a batalha...");

  }

  battleState.isShrineBattle = false;

  setTimeout(() => {
    fadeIn(() => {
      document.getElementById('battleUI').style.display = 'none';
      const canvas = document.getElementById('gameCanvas');
      if (canvas) canvas.style.display = 'block';
      fadeOut();
    });
  }, 1200);
}

function clearBattleMessage() {
  const messageElement = document.getElementById('battleMessage');
  if (messageElement) {
    messageElement.textContent = '';
    messageElement.style.animation = 'none'; // Reseta animação
  }
}


function atualizarInterfaceBatalha() {
  const { monstroSelvagem, playerMonster } = battleState;

  if (monstroSelvagem) {
    const vidaPercentual = (battleState.monstroSelvagem.vida / battleState.monstroSelvagem.vidaMaxima) * 100;
    document.getElementById('enemyHealth').style.width = `${vidaPercentual}%`;
    document.getElementById('enemyHealthText').textContent = `${battleState.monstroSelvagem.vida.toFixed(0)} / ${battleState.monstroSelvagem.vidaMaxima}`;
  }

  if (playerMonster) {
    const vidaPercentual = (battleState.playerMonster.health / battleState.playerMonster.vidaMaxima) * 100;
    document.getElementById('playerHealth').style.width = `${vidaPercentual}%`;
    document.getElementById('playerHealthText').textContent = `${battleState.playerMonster.health.toFixed(0)} / ${battleState.playerMonster.vidaMaxima.toFixed(0)}`;



 const btnHeavy = document.getElementById('btn-heavy');
    if (btnHeavy) {
      btnHeavy.textContent = battleState.carregandoAtaque 
        ? "DESFERIR!" 
        : "Ataque Carregado";
    }
  }
}


























































function podeAndar(newX, newY) {
  const col = Math.floor(newX / tileSize);
  const row = Math.floor(newY / tileSize);

  return (
    row >= 0 &&
    col >= 0 &&
    row < colisaoMapa.length &&
    col < colisaoMapa[0].length &&
    (colisaoMapa[row][col] === 0 || colisaoMapa[row][col] === 2) // Permite andar em áreas de encontro
  );
}



  
  function tryToMove() {
    if (isMoving || npcs.some(npc => npc.isTalking) || sistemaDialogo.isTalking || emCutscene) return;

    let dx = 0;
    let dy = 0;

    // Verifica todas as teclas de movimento (incluindo WASD)
    if (keys.ArrowUp || keys.W) dy = -tileSize;
    else if (keys.ArrowDown || keys.S) dy = tileSize;
    else if (keys.ArrowLeft || keys.A) dx = -tileSize;
    else if (keys.ArrowRight || keys.D) dx = tileSize;
    else return; // Nenhuma tecla de movimento pressionada

    // Calcula a nova posição
    const newWorldX = player.worldX + dx;
    const newWorldY = player.worldY + dy;

    // Verifica colisão
    if (podeAndar(newWorldX, newWorldY)) {
        isMoving = true;
        player.isAnimating = true;
        moveSteps = 0;
        currentStepX = dx / stepsPerTile;
        currentStepY = dy / stepsPerTile;
        
        // Atualiza a direção visual do personagem
        if (dx < 0) {
            player.direction = 'left';

        } else if (dx > 0) {
            player.direction = 'right';
      
        } else if (dy < 0) {
            player.direction = 'up';
        } else if (dy > 0) {
            player.direction = 'down';
        }
    }
}

function podeAndar(newX, newY) {
  const col = Math.floor(newX / tileSize);
  const row = Math.floor(newY / tileSize);

  return (
    row >= 0 &&
    col >= 0 &&
    row < colisaoMapa.length &&
    col < colisaoMapa[0].length &&
    (colisaoMapa[row][col] === 0 || colisaoMapa[row][col] === 2) // Permite andar em áreas de encontro
  );
}






  function update() {

    verificarTransicoesDeMapa();

    if (isMoving) {
      player.worldX += currentStepX;
      player.worldY += currentStepY;
      mapOffsetX += currentStepX;
      mapOffsetY += currentStepY;
      
      if (moveSteps % player.animationSpeed === 0) {
        player.currentFrame = (player.currentFrame + 1) % player.totalFrames;
      }
      
      moveSteps++;
      
      if (moveSteps >= stepsPerTile) {
        isMoving = false;
        player.isAnimating = false;
        player.currentFrame = 0;
        
        // Ajuste final para alinhar ao tile
        player.worldX = Math.round(player.worldX / tileSize) * tileSize;
        player.worldY = Math.round(player.worldY / tileSize) * tileSize;
        
        // SALVA A POSIÇÃO AQUI!
        salvarPosicao(player.worldX, player.worldY, player.direction);
        
        mapOffsetX = player.worldX - canvas.width / 2;
        mapOffsetY = player.worldY - canvas.height / 2;
        tryToMove();
      }
    }
    draw();
    requestAnimationFrame(update);
  }

    
    function draw() {
        // Limpa o canvas de forma otimizada
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Configurações de qualidade PARA PIXEL ART (diferente do padrão)
        ctx.imageSmoothingEnabled = false; // DESATIVADO para pixel art
        ctx.msImageSmoothingEnabled = false; // Para IE
        ctx.mozImageSmoothingEnabled = false; // Para Firefox
        ctx.webkitImageSmoothingEnabled = false; // Para Safari/Chrome antigos
        
        // Desenha o mapa (com smoothing opcional)
        ctx.save();
        ctx.imageSmoothingEnabled = true; // Ativa só para o mapa se necessário
        ctx.drawImage(
            mapaImg,
            Math.round(mapOffsetX), Math.round(mapOffsetY),
            canvas.width, canvas.height,
            0, 0,
            canvas.width, canvas.height
        );
        ctx.restore();
        
        // Desenha NPCs
        npcs.forEach(npc => {
            if (npc.isUsed) return;

            if (!npc.sprite.complete || !npc.sprite.naturalWidth || !npc.sprite.naturalHeight) return;

            const npcScreenX = Math.round(npc.worldX - mapOffsetX);
            const npcScreenY = Math.round(npc.worldY - mapOffsetY);
            
            ctx.save();
            ctx.imageSmoothingEnabled = false; // Desativado para sprites pixelados
            
            // Garante que o tamanho desenhado seja múltiplo do tamanho original
            const renderSize = Math.ceil(tileSize / npc.sprite.height) * npc.sprite.height;
            
            ctx.drawImage(
                npc.sprite,
                0, 0, npc.sprite.width, npc.sprite.height,
                Math.round(npcScreenX - renderSize/2), 
                Math.round(npcScreenY - renderSize/2),
                renderSize, 
                renderSize
            );
            ctx.restore();

// Verifica se o jogador pode interagir com este NPC específico
const canInteract = Math.sqrt(
    Math.pow(player.worldX - npc.worldX, 2) + 
    Math.pow(player.worldY - npc.worldY, 2)
) <= npc.interactionRange;

// Mostra nome do NPC se estiver perto e não estiver conversando
if (canInteract && !npc.isTalking) {
    ctx.fillStyle = 'white';
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 2;
    ctx.textAlign = 'center';
    ctx.imageRendering = 'optimizeQuality';
    ctx.font = '18px MedievalSharp';
    
    ctx.strokeText(npc.name, npcScreenX, npcScreenY - 20);
    ctx.fillText(npc.name, npcScreenX, npcScreenY - 20);
}
});

if (player.spriteSheet) {
  let spriteRow = 0;
  if (player.direction === 'right') spriteRow = 1;  
  else if (player.direction === 'up') spriteRow = 2;
  else if (player.direction === 'left') spriteRow = 3;

  ctx.save();
  ctx.imageSmoothingEnabled = false; // Importante para pixel art
  
  // Calcula posição centralizada e arredondada
  const playerX = Math.round(canvas.width / 2);
  const playerY = Math.round(canvas.height / 2);
  
  if (player.facingLeft) {
      ctx.translate(playerX + tileSize/2, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(
          player.spriteSheet, 
          player.currentFrame * tileSize,
          spriteRow * tileSize,
          tileSize, tileSize,
          0, 
          playerY - tileSize/2, 
          tileSize, 
          tileSize
      );
  } else {
      ctx.drawImage(
          player.spriteSheet, 
          player.currentFrame * tileSize,
          spriteRow * tileSize,
          tileSize, tileSize,
          playerX - tileSize/2,
          playerY - tileSize/2,
          tileSize,
          tileSize
      );
  }
  ctx.restore();
}

// Mostra diálogo se algum NPC ou o sistema estiver conversando
const talkingNPC = npcs.find(npc => npc.isTalking);
if (talkingNPC) {
showDialog(talkingNPC);
} else if (sistemaDialogo.isTalking) {
showDialog(sistemaDialogo);
} else if (npcCutsceneAtual && npcCutsceneAtual.isTalking) {
showDialog(npcCutsceneAtual);
}}
  }


// Função auxiliar para carregar imagens
function loadImage(src, isPixelArt = true) {
  return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
          if (isPixelArt) {
              // Para pixel art, não aplicamos buffer para não suavizar
              resolve(img);
          } else {
              // Para outras imagens, usamos o buffer com suavização
              const buffer = document.createElement('canvas');
              buffer.width = img.naturalWidth;
              buffer.height = img.naturalHeight;
              const bufferCtx = buffer.getContext('2d');
              bufferCtx.imageSmoothingEnabled = true;
              bufferCtx.drawImage(img, 0, 0);
              resolve(buffer);
          }
      };
      img.onerror = reject;
      img.src = src;
  });
}