const urlApi = "http://localhost:3000/api/v1"
function mostrarMensagem(texto, erro = false) {
   const resultado = document.getElementById("resultado")
   resultado.textContent = texto
   resultado.style.color = erro ? "red" : "green"
}
function pegarCampos() {
   return {
       id: document.getElementById("id").value.trim(),
       produto: document.getElementById("produto").value.trim(),
       tipo: document.getElementById("tipo").value,
       quantidade: Number(document.getElementById("quantidade").value),
       responsavel: document.getElementById("responsavel").value.trim()
   }
}
function validarCampos({ id, produto, tipo, quantidade, responsavel }) {
   if (!id || !produto || !responsavel || !["E", "S"].includes(tipo)) {
       throw new Error("Preencha todos os campos corretamente.")
   }
   if (!Number.isFinite(quantidade) || quantidade <= 0) {
       throw new Error("A quantidade deve ser maior que zero.")
   }
}
function preencherCampos(movimentacao) {
   document.getElementById("id").value = movimentacao.id
   document.getElementById("produto").value = movimentacao.produto
   document.getElementById("tipo").value = movimentacao.tipo
   document.getElementById("quantidade").value = movimentacao.quantidade
   document.getElementById("responsavel").value = movimentacao.responsavel
}
function limparCampos() {
   document.getElementById("id").value = ""
   document.getElementById("produto").value = ""
   document.getElementById("tipo").value = ""
   document.getElementById("quantidade").value = ""
   document.getElementById("responsavel").value = ""
}
async function requisitar(url, opcoes) {
   const response = await fetch(url, opcoes)
   const data = await response.json()
   if (!response.ok) {
       throw new Error(data.message || "O servidor não conseguiu concluir a solicitação.")
   }
   return data
}
function exibirMovimentacoes(movimentacoes) {
   const container = document.getElementById("movimentacoes")
   if (movimentacoes.length === 0) {
       container.textContent = "Nenhuma movimentação encontrada."
       return
   }
   const lista = document.createElement("ul")
   movimentacoes.forEach(movimentacao => {
       const item = document.createElement("li")
       const tipo = movimentacao.tipo === "E" ? "Entrada" : "Saída"
       item.textContent = `ID: ${movimentacao.id} | Produto: ${movimentacao.produto} | Tipo: ${tipo} | Quantidade: ${movimentacao.quantidade} | Responsável: ${movimentacao.responsavel}`
       lista.appendChild(item)
   })
   container.replaceChildren(lista)
}
async function cadastrar() {
   try {
       const movimentacao = pegarCampos()
       validarCampos(movimentacao)
       const data = await requisitar(`${urlApi}/movimentacao`, {
           method: "POST",
           headers: { "Content-Type": "application/json" },
           body: JSON.stringify(movimentacao)
       })
       mostrarMensagem(data.message)
       limparCampos()
       await buscarTodos()
   } catch (error) {
       mostrarMensagem(error.message, true)
   }
}
async function buscarTodos() {
   try {
       const data = await requisitar(`${urlApi}/movimentacoes`)
       exibirMovimentacoes(data.movimentacoes)
       await buscarSaldos()
   } catch (error) {
       mostrarMensagem(error.message, true)
   }
}
async function procurar() {
   const id = document.getElementById("id").value.trim()
   if (!id) {
       await buscarTodos()
       return
   }
   try {
       const data = await requisitar(`${urlApi}/movimentacao/${encodeURIComponent(id)}`)
       preencherCampos(data.movimentacao)
       exibirMovimentacoes([data.movimentacao])
       mostrarMensagem("Movimentação encontrada.")
   } catch (error) {
       mostrarMensagem(error.message, true)
   }
}
async function atualizar() {
   const movimentacao = pegarCampos()
   try {
       validarCampos(movimentacao)
       const { id, ...dados } = movimentacao
       const data = await requisitar(`${urlApi}/movimentacao/${encodeURIComponent(id)}`, {
           method: "PUT",
           headers: { "Content-Type": "application/json" },
           body: JSON.stringify(dados)
       })
       mostrarMensagem(data.message)
       await buscarTodos()
   } catch (error) {
       mostrarMensagem(error.message, true)
   }
}
async function remover() {
   const id = document.getElementById("id").value.trim()
   if (!id) {
       mostrarMensagem("Informe o ID da movimentação que deseja remover.", true)
       return
   }
   try {
       const data = await requisitar(`${urlApi}/movimentacao/${encodeURIComponent(id)}`, {
           method: "DELETE"
       })
       mostrarMensagem(data.message)
       limparCampos()
       await buscarTodos()
   } catch (error) {
       mostrarMensagem(error.message, true)
   }
}
async function buscarSaldos() {
   const data = await requisitar(`${urlApi}/saldos`)
   const container = document.getElementById("saldos")
   const lista = document.createElement("ul")
   for (const produto in data.saldos) {
       const item = document.createElement("li")
       item.textContent = produto + ": " + data.saldos[produto] + " un."
       lista.appendChild(item)
   }
   if (lista.children.length === 0) {
       container.textContent = "Nenhum produto em estoque."
       return
   }
   container.replaceChildren(lista)
}
buscarTodos()