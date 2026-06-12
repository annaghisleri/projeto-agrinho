// --- VARIÁVEIS DO JOGO ---
let estadoJogo = "PLAY"; // PLAY, LOSE, WIN
let pontuacao = 0;

// Jogador (Protetor da Natureza) - TAMANHO 50x50
let jogador;

// Listas para gerenciar os objetos caindo e cenário
let itens = [];
let listaArvores = [];
let nuvens = [];

// Configurações de tempo
let tempoUltimoItem = 0;
let frequenciaItens = 800; 

// Efeito de movimento do cenário (Animação)
let tempoOndas = 0;

function setup() {
  createCanvas(600, 520);
  
  // Jogador redimensionado para ficar maior
  jogador = {
    x: width / 2,
    y: height - 155, 
    w: 50,
    h: 50
  };

  // Inicializa algumas nuvens em posições aleatórias
  for (let i = 0; i < 3; i++) {
    nuvens.push({ x: random(0, width), y: random(20, 80), vel: random(0.2, 0.5), tam: random(40, 70) });
  }

  // Inicializa as árvores decorativas fixas do cenário
  for (let i = 0; i < 12; i++) {
    listaArvores.push({ 
      x: random(20, width - 20), 
      y: random(height - 210, height - 160), 
      t: random(30, 45) 
    });
  }
}

function draw() {
  // 1. CÉU AZUL
  background(164, 214, 247); 
  
  // 2. DESENHO DO SOL
  noStroke();
  fill(255, 225, 100);
  ellipse(520, 50, 65, 65);
  fill(255, 240, 150, 100);
  ellipse(520, 50, 85, 85);

  // 3. MOVIMENTO E DESENHO DAS NUVENS
  gerenciarNuvens();

  // 4. DESENHO DAS MONTANHAS (Fundo)
  desenharMontanhas();

  // 5. MARGEM DA FAZENDA (Grama)
  fill(120, 175, 90);
  rect(0, 260, width, 150);

  // 6. DESENHO DA MATA CILIAR (Apenas Decoração)
  desenharMataCiliar();

  // 7. DESENHO DO RIO AZUL COM ONDAS
  desenharRioComOndas();

  if (estadoJogo === "PLAY") {
    // Movimento do Jogador (Mouse no eixo X)
    jogador.x = constrain(mouseX, 25, width - 25);
    
    // Desenho do Jogador Maior e Proporcional
    fill(0, 0, 0, 40);
    ellipse(jogador.x, jogador.y + 22, 42, 12); // Sombra aumentada
    
    fill(245, 185, 140);
    ellipse(jogador.x, jogador.y - 18, 24, 24); // Cabeça aumentada
    
    fill(45, 90, 165);
    rect(jogador.x - 14, jogador.y - 6, 28, 30, 5); // Camisa aumentada
    
    fill(210, 170, 70);
    arc(jogador.x, jogador.y - 18, 42, 18, PI, TWO_PI); // Chapéu de palha aumentado
    
    // Geração de novos itens caindo do céu
    if (millis() - tempoUltimoItem > frequenciaItens) {
      criarItemRealista();
      tempoUltimoItem = millis();
    }

    // Atualização de física e colisões
    gerenciarItensRealistas();

    // Interface Gráfica Simplificada
    desenharPainel();
    
    // CONDIÇÃO DE VITÓRIA: SE ATINGIR 100 PONTOS
    if (pontuacao >= 100) {
      estadoJogo = "WIN";
    }

  } else {
    desenharTelaFinal();
  }
}

// --- DESENHO DOS ELEMENTOS DO CENÁRIO ---

function gerenciarNuvens() {
  fill(255, 255, 255, 230);
  noStroke();
  for (let n of nuvens) {
    n.x += n.vel;
    if (n.x > width + 50) n.x = -50;
    
    ellipse(n.x, n.y, n.tam, n.tam * 0.7);
    ellipse(n.x - n.tam*0.3, n.y + n.tam*0.1, n.tam*0.7, n.tam*0.5);
    ellipse(n.x + n.tam*0.3, n.y + n.tam*0.1, n.tam*0.7, n.tam*0.5);
  }
}

function desenharMontanhas() {
  fill(75, 120, 105);
  beginShape();
  vertex(0, 260); vertex(120, 140); vertex(260, 200); vertex(420, 110); vertex(600, 260);
  endShape(CLOSE);

  fill(95, 145, 120);
  beginShape();
  vertex(0, 260); vertex(80, 180); vertex(200, 160); vertex(340, 220); vertex(500, 150); vertex(600, 260);
  endShape(CLOSE);
}

function desenharRioComOndas() {
  fill(40, 130, 215); 
  noStroke();
  rect(0, 410, width, 110);

  stroke(255, 255, 255, 70);
  strokeWeight(2);
  noFill();
  tempoOndas += 0.04;
  
  for (let f = 430; f < height; f += 30) {
    beginShape();
    for (let x = 0; x <= width; x += 20) {
      let y = f + sin(x * 0.03 + tempoOndas + f) * 4;
      vertex(x, y);
    }
    endShape();
  }
  noStroke();
}

function desenharMataCiliar() {
  for (let a of listaArvores) {
    fill(0, 0, 0, 35);
    ellipse(a.x, a.y + 5, a.t * 0.4, 8); 
    
    fill(110, 75, 45);
    rect(a.x - (a.t * 0.1), a.y - (a.t * 0.5), a.t * 0.2, a.t * 0.6); 
    
    fill(40, 135, 75);
    ellipse(a.x, a.y - (a.t * 0.6), a.t, a.t);
    fill(60, 165, 95);
    ellipse(a.x - (a.t * 0.15), a.y - (a.t * 0.75), a.t * 0.7, a.t * 0.7);
  }
}

// --- CRIAÇÃO E GERENCIAMENTO DOS ITENS ---

function criarItemRealista() {
  let tipos = ['garrafa', 'pneu', 'lata', 'sacola'];
  let tipoEscolhido = random(tipos);

  let novoItem = {
    x: random(40, width - 40),
    y: -30,
    tipo: tipoEscolhido,
    velocidade: random(3.0, 5.0),
    tamanho: 24,
    rotacao: random(0, TWO_PI),
    velRotacao: random(-0.04, 0.04)
  };
  itens.push(novoItem);
}

function gerenciarItensRealistas() {
  for (let i = itens.length - 1; i >= 0; i--) {
    let item = itens[i];
    item.y += item.velocidade;
    item.rotacao += item.velRotacao;

    push();
    translate(item.x, item.y);
    rotate(item.rotacao);
    noStroke();

    if (item.tipo === 'garrafa') {
      fill(150, 210, 230, 200);
      rect(-4, -10, 8, 18, 2);
      fill(220, 50, 50);
      rect(-2, -13, 4, 3);
    } 
    else if (item.tipo === 'pneu') {
      fill(50); ellipse(0, 0, 18, 18);
      fill(120, 175, 90); ellipse(0, 0, 8, 8); 
    } 
    else if (item.tipo === 'lata') {
      fill(180); rect(-6, -9, 12, 16, 2);
      fill(200, 50, 50); rect(-6, -4, 12, 5);
    }
    else if (item.tipo === 'sacola') {
      fill(240, 240, 240, 210);
      ellipse(0, 0, 15, 15);
      triangle(-6, 2, -10, -8, -2, -2);
      triangle(6, 2, 10, -8, 2, -2);   
    }
    pop();

    // Colisão usando dist() baseado no tamanho maior do jogador
    let distanciaDoJogador = dist(item.x, item.y, jogador.x, jogador.y);
    if (distanciaDoJogador < (item.tamanho + jogador.w) / 2) {
      pontuacao += 1; // Coletou lixo: Adiciona +1 ponto
      itens.splice(i, 1);
      continue;
    }

    // SE O LIXO CAIR NA ÁGUA: VOCÊ PERDE IMEDIATAMENTE
    if (item.y > 410) {
      estadoJogo = "LOSE";
      itens.splice(i, 1);
    }
  }
}

function desenharPainel() {
  fill(255, 245);
  stroke(110, 150, 90);
  strokeWeight(2);
  rect(15, 15, 570, 45, 6);
  
  noStroke();
  fill(40);
  textSize(16);
  textStyle(BOLD);
  textAlign(CENTER, CENTER);
  text("🎯 Pontuação: " + pontuacao + " / 100", width / 2, 38);
  textStyle(NORMAL);
}

function mousePressed() {
  if (estadoJogo !== "PLAY") return;
  for (let i = itens.length - 1; i >= 0; i--) {
    let item = itens[i];
    if (dist(mouseX, mouseY, item.x, item.y) < item.tamanho) {
      itens.splice(i, 1);
      pontuacao += 1; 
      break;
    }
  }
}

function keyPressed() {
  if (key === ' ' || keyCode === 32) {
    if (estadoJogo !== "PLAY") {
      reiniciarJogoCompleto();
    }
  }
}

function reiniciarJogoCompleto() {
  pontuacao = 0;
  itens = [];
  estadoJogo = "PLAY";
}

function desenharTelaFinal() {
  fill(15, 25, 20, 220);
  rect(0, 0, width, height);

  textAlign(CENTER, CENTER);
  textStyle(BOLD);
  textSize(26);

  if (estadoJogo === "WIN") {
    fill(110, 225, 130);
    text("🏆 PARABÉNS, FAZENDEIRO! 🏆", width / 2, height / 2 - 40);
    textSize(16);
    textStyle(NORMAL);
    fill(240);
    text("Você coletou 100 lixos com sucesso!\nSua dedicação salvou a vida dos peixes\ne não deixou o nosso lindo rio poluir! 🐟✨", width / 2, height / 2 + 15);
  } else if (estadoJogo === "LOSE") {
    fill(235, 90, 90);
    text("⛈️ GAME OVER ⛈️", width / 2, height / 2 - 30);
    textSize(16);
    textStyle(NORMAL);
    fill(240);
    text("O lixo caiu na água e poluiu o rio de primeira!", width / 2, height / 2 + 15);
  }

  textSize(15);
  fill(170, 210, 255);
  textStyle(BOLD);
  text("Pressione a [ BARRA DE ESPAÇO ] para tentar de novo", width / 2, height / 2 + 85);
  textStyle(NORMAL);
}