const cepInput = document.getElementById("cep");
const logradouroInput = document.getElementById("logradouro");
const bairroInput = document.getElementById("bairro");
const localidadeInput = document.getElementById("localidade");
const ufInput = document.getElementById("uf");
const dialog = document.getElementById("erro-dialog");
const fecharDialogBtn = document.getElementById("fechar-dialog");
const body = document.querySelector("body");

// Cria event listner de input no campo de CEP
cepInput.addEventListener("input", (e) => {
  // Obtém o valor que está sendo digitado e obtém a posição do hífen
  let cepValor = e.target.value;
  let localizaHifen = cepValor.indexOf("-");

  // Inpede que o usuário digite qualquer carater que não seja um número ou hífen
  for (let i = 0; i < cepValor.length; i++) {
    if (isNaN(parseInt(cepValor[i])) && cepValor[i] != "-") {
      cepInput.value = cepValor.replace(cepValor[i], "");
      throw Error("Digite apenas números");
    }
  }

  // Manda informações para função que formata CEP e recebe o valor do mesmo sem o hífem
  const cep = formataCep(cepValor, localizaHifen);

  // Valida para que apenas realize a busca caso o valor recebido tenha 8 números e exista
  if (cep && cep.length == 8) {
    // Função que faz a requisição das informações do CEP
    buscaCep(cep)
      // Caso positivo acrescenta as informações nos inputs
      .then((cepInfo) => {
        logradouroInput.value = cepInfo.logradouro;
        bairroInput.value = cepInfo.bairro;
        localidadeInput.value = cepInfo.localidade;
        ufInput.value = cepInfo.uf;
      })
      // Em caso de erro, apesenta mensagem de erro no console
      .catch((error) => console.error(error));
  } else {
    // Caso não esteja tentando fazer a busca do CEP, limpa todos os inputs
    logradouroInput.value = "";
    bairroInput.value = "";
    localidadeInput.value = "";
    ufInput.value = "";
  }
});

// Função que formata o CEP digitado, posiciona hífem no local correto
function formataCep(cepValor, localizaHifen) {
  // Validação para funcionar apenas se tiver 8 ou mais números
  if (cepValor.length >= 8) {
    // Caso que o hífem existe mas não está na posição correta
    if (localizaHifen != 5 && localizaHifen != -1) {
      // Remove hífem e posiciona na posição correta (5° posição)
      cepFormatado = cepValor.replace("-", "");
      cepHifen = [cepFormatado.slice(0, 5), cepFormatado.slice(5)].join("-");
      cepInput.value = cepHifen;
    }

    switch (localizaHifen) {
      // Caso em que não possua hífem
      case -1:
        // Recorta o valor digitado para acrescentar o hífem na posição correta.
        // Retorna o CEP sem o hífem
        cepInicio = cepValor.slice(0, 5);
        cepFinal = cepValor.slice(5);
        cepFormatado = [cepInicio, cepFinal].join("-");
        cepInput.value = cepFormatado;
        return cepInicio + cepFinal;

      // Caso do hífem correto
      case 5:
        // Apenas retira o hífem e retorna o CEP
        cepFormatado = cepValor.replace("-", "");
        return cepFormatado;
    }
  }
}

// Função assincrona para realizar a busca do CEP
async function buscaCep(cep) {
  // Faz requisição armazenando os dados da promisse
  const res = await fetch(`https://viacep.com.br/ws/${cep}/json`);
  if (!res.ok) {
    throw Error("Erro ao acessar a URL"); //URL sempre retorna estatus code 200
  }
  const data = await res.json();
  // Caso de erro retorna conteudo de error: true
  if (data.erro) {
    // Função que formata DOM para caso de erro
    erroRequisição();
    throw Error("Erro na busca do CEP");
  }
  return data;
}

// Função que formata elementos do DOM para caso de erros
function erroRequisição() {
  // Adiciona classe que bloqueia o acesso aos inputs
  let inpusts = document.querySelectorAll("form input");
  inpusts.forEach((input) => {
    input.classList.add("input_bloqueado");
  });
  let labels = document.querySelectorAll("form label");
  labels.forEach((label) => {
    label.classList.add("input_bloqueado");
  });
  // Mostra elemento de dialog e mostra after do body com a cor de fundo
  dialog.style.display = "block";
  fecharDialogBtn.focus();
  body.style.setProperty("--display_after_body", "flex");
  cepInput.value = "";
  // Cria event listner de click para o botão de fechar o dialog
  fecharDialogBtn.addEventListener(
    "click",
    () => {
      // Remove todas as propriedades e classes acrescentadas
      dialog.style.display = "none";
      body.style.removeProperty("--display_after_body");
      labels.forEach((label) => {
        label.classList.remove("input_bloqueado");
      });
      inpusts.forEach((input) => {
        input.classList.remove("input_bloqueado");
      });
      cepInput.focus();
    },
    // Garante que o event listner seja executado apenas uma vez
    { once: true }
  );
}
