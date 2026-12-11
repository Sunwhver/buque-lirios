<div align="center">
  <img src="./assets/banner.svg" alt="Procedural Lily Bouquet 3D Banner" width="100%" />
</div>

<br />

<div align="center">
  <a href="https://sunwhver.github.io/buque-lirios/">
    <img src="./assets/btn-demo.svg" alt="Ver Preview Online" height="46" />
  </a>
  &nbsp;&nbsp;&nbsp;
  <a href="https://github.com/Sunwhver/buque-lirios">
    <img src="./assets/btn-code.svg" alt="Explorar Código" height="46" />
  </a>
</div>

<br />

<div align="center">
  <img src="./assets/divider-neon.svg" alt="Divisória" width="100%" height="4" />
</div>

<br />

## ✦ Sobre o Projeto

<table>
  <tr>
    <td valign="top" width="66%">
      O <strong>Procedural Lily Bouquet 3D</strong> é uma experiência interativa de <strong>arte generativa na web</strong> que constrói um buquê de lírios tridimensional inteiramente via código, sem nenhum modelo <code>.obj</code> ou <code>.gltf</code> pronto.
      <br /><br />
      Cada pétala recurvada, estame com pólen, pistilo, botão fechado, folha e caule é calculado matematicamente e convertido em uma <strong>nuvem de milhares de pontos luminosos</strong> com sombreamento customizado em GLSL.
      <br /><br />
      Além da rotação automática suave e do controle livre de câmera com o mouse (<code>OrbitControls</code>), o projeto conta com um <strong>menu recolhível em vidro fosco</strong> no canto superior esquerdo para trocar a paleta de cores do buquê ao vivo.
    </td>
    <td align="center" valign="middle" width="34%">
      <img src="./assets/card-shader.jpeg" alt="Nuvem de Pontos & GLSL" width="210" />
      <br /><br />
      <img src="./assets/card-botanical.svg" alt="Anatomia Botânica 3D" width="210" />
    </td>
  </tr>
</table>

<br />

<div align="center">
  <img src="./assets/divider-neon.svg" alt="Divisória" width="100%" height="4" />
</div>

<br />

## ✦ Preview Animado & Galeria

<div align="center">
  <p>
    <em>Demonstração do buquê em 3D rotacionando sob céu estrelado e alternando paletas em tempo real:</em>
  </p>

  <img src="./assets/buque-demo.gif" alt="Demonstração do Buquê de Lírios 3D" width="82%" />

  <br /><br />

  <table>
    <tr>
      <td align="center" width="20%">
        <img src="./assets/tema-rosa.png" alt="Tema Rosa Lírio" width="150" />
        <br />
        <sub><strong>Rosa Lírio</strong></sub>
      </td>
      <td align="center" width="20%">
        <img src="./assets/tema-perola.png" alt="Tema Pérola" width="150" />
        <br />
        <sub><strong>Pérola</strong></sub>
      </td>
      <td align="center" width="20%">
        <img src="./assets/tema-dourado.png" alt="Tema Dourado" width="150" />
        <br />
        <sub><strong>Dourado</strong></sub>
      </td>
      <td align="center" width="20%">
        <img src="./assets/tema-lavanda.png" alt="Tema Lavanda" width="150" />
        <br />
        <sub><strong>Lavanda</strong></sub>
      </td>
      <td align="center" width="20%">
        <img src="./assets/tema-carmesim.png" alt="Tema Carmesim" width="150" />
        <br />
        <sub><strong>Carmesim</strong></sub>
      </td>
    </tr>
  </table>
</div>

<br />

<div align="center">
  <img src="./assets/divider-neon.svg" alt="Divisória" width="100%" height="4" />
</div>

<br />

## ✦ Tecnologias & Por Que Foram Escolhidas

<div align="center">

<p>
  <img src="https://skillicons.dev/icons?i=html,css,js,threejs,git,github,vscode&theme=dark" alt="Tech Stack" />
</p>

<p>
  <img src="https://img.shields.io/badge/Three.js_r170-A855F7?style=for-the-badge&logo=threedotjs&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/WebGL_%26_GLSL_Shaders-F472B6?style=for-the-badge&logo=webgl&logoColor=1E0B36" alt="WebGL & Shaders" />
  <img src="https://img.shields.io/badge/Arte_Procedural-C084FC?style=for-the-badge&logoColor=1E0B36" alt="Arte Procedural" />
  <img src="https://img.shields.io/badge/ES_Modules_%28Zero_Build%29-F9A8D4?style=for-the-badge&logo=javascript&logoColor=1E0B36" alt="ES Modules" />
</p>

</div>

<br />

<table>
  <tr>
    <th align="left" width="26%">Tecnologia</th>
    <th align="left" width="74%">Papel e Motivo da Escolha no Projeto</th>
  </tr>
  <tr>
    <td><strong>HTML5 + Import Map</strong></td>
    <td>Estrutura leve com carregamento nativo de ES Modules direto via CDN, eliminando a necessidade de <code>node_modules</code> ou <em>bundlers</em> pesados para rodar o projeto.</td>
  </tr>
  <tr>
    <td><strong>CSS3 (Glassmorphism)</strong></td>
    <td>Configura o viewport em tela cheia (<code>100vw × 100vh</code>) sobre fundo escuro e estiliza o menu recolhível à esquerda com efeito de vidro translúcido (<code>backdrop-filter</code>).</td>
  </tr>
  <tr>
    <td><strong>JavaScript ES6+</strong></td>
    <td>Executa a matemática paramétrica (curvas de Bézier, Catmull-Rom, ondulações senoidais) e o gerador determinístico <code>mulberry32</code>, mantendo o formato idêntico ao trocar de cor.</td>
  </tr>
  <tr>
    <td><strong>Three.js + Shaders GLSL</strong></td>
    <td>Renderiza dezenas de milhares de partículas com <code>BufferGeometry</code> e <code>ShaderMaterial</code> customizado, calculando luz difusa, brilho de contorno (<em>rim light</em>) e cintilação estelar em tempo real.</td>
  </tr>
</table>

<br />

<div align="center">
  <img src="./assets/divider-neon.svg" alt="Divisória" width="100%" height="4" />
</div>

<br />

## ✦ Como o Projeto Foi Construído

1. **Cena 3D & Órbita Suave (`main.js`):** inicialização de `Scene`, `PerspectiveCamera`, `WebGLRenderer` e `OrbitControls` com amortecimento (*damping*) e rotação automática.
2. **Nuvem de Pontos (`Cloud`):** classe responsável por transformar superfícies matemáticas e curvas em atributos de posição, normal, cor sRGB e tamanho de partícula.
3. **Anatomia Botânica Procedural:**
   - **Tépalas internas e externas:** curvatura integrada que abre e recurva para trás, com bordas onduladas (*ruffle*), faixa clara na garganta, pintas orgânicas e papilas em relevo.
   - **Estames, pistilo e botões:** 6 estames com anteras e pólen, pistilo central com estigma verde, botões fechados com três sulcos e caules curvos com folhas arqueadas.
4. **Iluminação por Shader & Céu Estrelado:** `ShaderMaterial` próprio para simular volume e brilho nas partículas das flores, acompanhado de 440 estrelas cintilantes ao fundo.
5. **Seletor Interativo de Temas:** menu recolhível (`trocar cor do lírio`) que reconstrói a nuvem de pontos instantaneamente preservando a mesma semente aleatória.

<br />

<div align="center">
  <img src="./assets/divider-neon.svg" alt="Divisória" width="100%" height="4" />
</div>

<br />

## ✦ Como Baixar e Visualizar o Preview

### 1. Clonar o repositório na sua máquina

```bash
git clone [https://github.com/Sunwhver/buque-lirios.git](https://github.com/Sunwhver/buque-lirios.git)
cd buque-lirios
```

<p align="center">
  <strong>⋆.˚✮ Feito por Diana Zamprogna ✮˚.⋆</strong><br />
  <sub>Obrigada por ler até aqui!</sub>
</p>