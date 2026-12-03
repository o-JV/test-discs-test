console.log = function() {};

const prologueText = {
  prologue1: "Prólogo:\nO sol brilhava intensamente sobre a Academia... lançando seus raios dourados sobre o imponente edifício e criando um espetáculo de luz e sombras no amplo pátio.\nEra um dia claro e ensolarado, com uma leve brisa que balançava as folhas das árvores que ladeavam o caminho até a entrada da academia.\nO céu azul sem nuvens parecia prometer um dia de grandes começos e novas oportunidades.",
  prologue2: "O pátio da academia estava vibrante de atividade.\nAlunos de diversas idades e origens se reuniam, formando grupos animados enquanto trocavam sorrisos e conversas animadas.\nO ambiente estava repleto de uma energia contagiante, e o som de risos e murmúrios preenchia o ar, misturando-se com o canto alegre dos pássaros que voavam sobre o campus.",
  prologue3: "Na frente, em um pequeno palco improvisado, o Diretor da Academia Heroes aguardava com uma postura digna e acolhedora.\nSeu olhar atento percorria a multidão de jovens e suas famílias, uma expressão de orgulho estampada em seu rosto.\nVestido com um traje cerimonial que refletia o prestígio da instituição, o Diretor preparava-se para dar um discurso que marcaria o início de uma nova jornada para os futuros heróis.",
  prologue4: "Com um gesto calmo, ele ergueu as mãos, pedindo silêncio.\nA multidão se acalmou, e os alunos, agora focados, observavam com expectativa.\nO Diretor começou a falar, suas palavras cheias de sabedoria e encorajamento...",
  directorSpeech1: "Diretor:\nMeus pequenos prodígios, hoje é um dia muito especial para todos nós, hoje é o primeiro dia de um sonho, onde um de vocês vai sair daqui sendo Heroes...",
  directorSpeech2: "Para todos, uma boa sorte, quaisquer que seja a dúvida podem me procurar em minha sala, agora vamos ao primeiro dia de aula!",
  postSpeech: "O Diretor depois de acabar seu discurso...\nSe retira deixando os alunos com os professores, para que possam se dirigir para suas devidas salas...",
  classroomIntro: "Ao chegar na sala...",
  askFirstStudentName: "Professor: Qual é o seu nome?\n(Escolha o nome do seu primeiro colega)",
  askSecondStudentName: "Depois de saber o nome do primeiro aluno, ele se vira e olha para o segundo\n(Escolha o nome do seu segundo colega)",
  askThirdStudentName: "Finalmente, o professor pergunta o nome do último aluno.",
  askPlayerName: "Depois de saber o nome do último aluno, o professor se volta para você.",
  professorAskPlayerName: "Professor: E você, qual é o seu nome?",
  endprologue: "Eu confio em ti...",

};

const videoTimings = {
  prologue1: 26,
  prologue2: 27,
  prologue3: 13,
  directorSpeech1: 4,
  directorSpeech2: 5,
  endprologue4: 10
};

const textos = Object.entries(prologueText);
const menu = document.getElementById("menu");
const dialogo = document.getElementById("dialogo");
const textoDialogo = document.getElementById("textoDialogo");
const nextBtn = document.getElementById("nextBtn");
const video = document.getElementById("backgroundVideo");


let estadoDoJogo = {
  nomes: {
    aluno1: "",
    aluno2: "",
    aluno3: "",
    jogador: ""
  },
  textoIndex: 0
};

function carregarEstado() {
  const salvo = localStorage.getItem("estadoDoJogo");
  if (salvo) {
    estadoDoJogo = JSON.parse(salvo);
    console.log("Estado carregado:", estadoDoJogo);
  }
}

function salvarEstado() {
  localStorage.setItem("estadoDoJogo", JSON.stringify(estadoDoJogo));
  console.log("Estado salvo:", estadoDoJogo);
}

function salvarNome(chave, nome) {
  switch (chave) {
    case "askFirstStudentName":
      estadoDoJogo.nomes.aluno1 = nome;
      break;
    case "askSecondStudentName":
      estadoDoJogo.nomes.aluno2 = nome;
      break;
    case "askThirdStudentName":
      estadoDoJogo.nomes.aluno3 = nome;
      break;
    case "professorAskPlayerName":
      estadoDoJogo.nomes.jogador = nome;
      break;
  }
  salvarEstado();
}

function mostrarTextoAtual() {
  const [chave, texto] = textos[estadoDoJogo.textoIndex];
  textoDialogo.innerText = texto;

  const inputNome = document.getElementById("inputNome");
  const genero = estadoDoJogo.genero;

  const precisaNome = (
    chave === "askFirstStudentName" ||
    chave === "askSecondStudentName" ||
    chave === "askThirdStudentName" ||
    chave === "professorAskPlayerName"
  );

  if (precisaNome) {
    inputNome.style.display = "block";
    inputNome.focus();
  } else {
    inputNome.style.display = "none";
  }

  const tempo = videoTimings[chave];
  if (tempo !== undefined) {
    video.currentTime = tempo;
    video.play().then(() => {
      setTimeout(() => {
        video.pause();
      }, 1000);
    });
  }


nextBtn.onclick = () => {
  const [chave] = textos[estadoDoJogo.textoIndex];
  const inputNome = document.getElementById("inputNome");
  const nome = inputNome.value.trim();
  const genero = estadoDoJogo.genero;

  const precisaNome = (
    chave === "askFirstStudentName" ||
    chave === "askSecondStudentName" ||
    chave === "askThirdStudentName" ||
    chave === "professorAskPlayerName"
  );

  if (precisaNome) {
    if (!nome) {
      textoDialogo.innerText = "Isso... não é um nome, pode repetir?";
      return;
    }

    salvarNome(chave, nome);
    inputNome.value = "";
    inputNome.style.display = "none";

    if (chave === "professorAskPlayerName") {
      textoDialogo.innerText = genero === "feminino"
        ? `Bem-vinda, ${nome}!`
        : `Bem-vindo, ${nome}!`;
    } else {
      textoDialogo.innerText = `Bem-vindo, ${nome}!`;
    }

    estadoDoJogo.textoIndex++;
    salvarEstado();

    setTimeout(() => {
     
      if (estadoDoJogo.textoIndex < textos.length) {
        mostrarTextoAtual();
      } else {
        window.location.href = "../game/game.html"; 
      }
    }, 1200);
  } else {
    estadoDoJogo.textoIndex++;
    salvarEstado();

    if (estadoDoJogo.textoIndex < textos.length) {
      mostrarTextoAtual();
    } else {
      window.location.href = "../game/game.html";
    }
  }
};


}



window.addEventListener("DOMContentLoaded", () => {
  carregarEstado();

  const glitchTexts = document.querySelectorAll(".logo-name");
  glitchTexts.forEach(el => {
    const delay = (Math.random() * 2).toFixed(2) + 's';
    el.style.animationDelay = delay;
    el.classList.add("animate");
  });
});

document.getElementById("startBtn").onclick = () => {
  menu.style.display = "none";


  if (estadoDoJogo.textoIndex >= textos.length) {
    window.location.href = "../game/game.html";
    return;
  }


  if (!estadoDoJogo.genero) {
    document.getElementById("escolherGenero").style.display = "block";
  } else {
    dialogo.style.display = "block";
    mostrarTextoAtual();
  }
};

document.addEventListener("contextmenu", function (e) {
  e.preventDefault();
});

document.getElementById("resetBtn").onclick = () => {
  if (confirm("Tem certeza que deseja apagar TODO o seu progresso?")) {
    // Lista de TUDO que o jogo salva
    const chavesDoJogo = [
      "estadoDoJogo", "personagemCustomizado", "playerMonsters",
      "gameData", "ultimaPosicao", "givenDisks", "jaJogouIntro"
    ];

    chavesDoJogo.forEach(chave => localStorage.removeItem(chave));
    localStorage.removeItem("personagem"); // Chave antiga que sobrou

    location.reload();
  }
};

estadoDoJogo.genero = estadoDoJogo.genero || "";

function selecionarGenero(genero) {
  estadoDoJogo.genero = genero;
  salvarEstado();

  document.getElementById("escolherGenero").style.display = "none";
  dialogo.style.display = "block";

  estadoDoJogo.textoIndex = 0;
  mostrarTextoAtual();
}
