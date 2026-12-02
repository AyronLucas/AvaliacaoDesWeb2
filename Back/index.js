import express from 'express'
import cors from 'cors'
import db from './repository/index.js'
const app = express()
app.use(express.json())
app.use(cors())
//
function calcularSaldo(produto) {
   let saldo = 0
   db.forEach(c => {
       if (c.produto == produto) {
           if (c.tipo == "E") {
               saldo += Number(c.quantidade)
           } else {
               saldo -= Number(c.quantidade)
           }
       }
   })
   return saldo
}
// C
app.post("/api/v1/movimentacao", (req, res) => {
   const { id, produto, tipo, quantidade, responsavel } = req.body
   if (!id || !produto || !tipo || !quantidade || !responsavel) {
       res.status(400).send({ message: "Todos os campos são obrigatórios" })
       return
   }
   const existe = db.find(c => c.id == id)
   if (existe) {
       res.status(400).send({ message: "Já existe uma movimentação com esse ID" })
       return
   }
   if (tipo == "S" && Number(quantidade) > calcularSaldo(produto)) {
       res.status(400).send({ message: "Quantidade insuficiente em estoque" })
       return
   }
   db.push({ id, produto, tipo, quantidade: Number(quantidade), responsavel })
   res.status(201).send({ message: "Movimentação criada com sucesso" })
})
// R
app.get("/api/v1/movimentacoes", (req, res) => {
   res.send({ movimentacoes: db })
})
// R
app.get("/api/v1/saldos", (req, res) => {
   const saldos = {}
   db.forEach(c => {
       if (!saldos[c.produto]) {
           saldos[c.produto] = 0
       }
       if (c.tipo == "E") {
           saldos[c.produto] += Number(c.quantidade)
       } else {
           saldos[c.produto] -= Number(c.quantidade)
       }
   })
   res.send({ saldos: saldos })
})
// R
app.get("/api/v1/movimentacao/:id", (req, res) => {
   const { id } = req.params
   const movimentacao = db.find(c => c.id == id)
   if (!movimentacao) {
       res.status(404).send({ message: "Movimentação não encontrada" })
       return
   }
   res.send({ message: "Movimentação encontrada", movimentacao })
})
// U
app.put("/api/v1/movimentacao/:id", (req, res) => {
   const { id } = req.params
   const { produto, tipo, quantidade, responsavel } = req.body
   const movimentacao = db.find(c => c.id == id)
   if (!movimentacao) {
       res.status(404).send({ message: "Movimentação não encontrada" })
       return
   }
   if (produto) movimentacao.produto = produto
   if (tipo) movimentacao.tipo = tipo
   if (quantidade) movimentacao.quantidade = Number(quantidade)
   if (responsavel) movimentacao.responsavel = responsavel
   res.send({ message: "Movimentação atualizada com sucesso" })
})
// D
app.delete("/api/v1/movimentacao/:id", (req, res) => {
   const { id } = req.params
   const index = db.findIndex(c => c.id == id)
   if (index === -1) {
       res.status(404).send({ message: "Movimentação não encontrada" })
       return
   }
   db.splice(index, 1)
   res.send({ message: "Movimentação excluída com sucesso" })
})
app.listen(3000, () => {
   console.log("servidor rodando na porta 3000")
})