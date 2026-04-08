require ("dotenv").config();
const express = require('express');
const pool = require("./config/db");
const validarPost = require("./validacao/post");
const validarUsuarios = require("./validacao/usuarios");
const jwt = require("jsonwebtoken");
const auth = require("./auth/authLogin");
const bcrypt = require("bcrypt");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

//cadastro
app.post("/usuarios", validarUsuarios, async (req, res) => {
  try {
    const { nome, email, senha } = req.body;
    const senhaHast= await bcrypt.hash(senha, 10);
    const resultado = await pool.query(
      `
      INSERT INTO usuarios (nome, email, senha)
      VALUES ($1, $2, $3)
      RETURNING *
    `,

      [nome, email, senhaHast],
    );

    res.status(201).json({
      mensagem: "Usuário criado com sucesso",
      usuario: resultado.rows[0],
    });

  } catch (erro) {
    res.status(500).json({
      erro: "Erro ao criar usuário",
    });
  }

});

app.get("/", (req, res) => {
    res.send("<h1>red social</h1>");
});

// app.post("/posts",validarPost, async (req, res) =>{
//     try{
//         const {titulo, conteudo, usuario_id} = req.body;
//         const resultado = await pool.query(`
//             INSERT INTO post (titulo, conteudo, usuario_id)
//             VALUES ($1, $2, $3) RETURNING *
//         `, [titulo, conteudo, usuario_id]);
//         res.status(201).json({
//             mensagem: "Postagem criada com sucesso",
//             post: resultado.rows[0],
//         });
//     }catch (erro){
//         res.status(500).json({
//             erro: "Erro ao criar postagem",
//         });
//     }
// })


// Rota de Login
app.post("/login", async (req, res) => {
    const {email, senha} = req.body;

    try{
        const usuario = await pool.query(`
            SELECT * FROM usuarios WHERE email = $1
            `, 
            [email]
        );

        if (usuario.rows.length === 0) {
            return res.status(401).json({mensagem: "usuario nao encontrado"});
        }

        const senhaValida = await bcrypt.compare(senha, usuario.rows[0].senha);

        if(!senhaValida) {
            return res.status(401).json({
                mensagem: "senha invalida"
            })
        }

        const token = jwt.sign(
            {id: usuario.rows[0].id},
            process.env.JWT_SECRET,
            {expiresIn: "1h"}
        )

        console.log('Login secret:', process.env.JWT_SECRET);
        res.json({token})

    } catch (error) {
        console.log('error no login:', error);
        res.status(500).json({
            mensagem: "erro interno do servidor"
        })
    }
})

app

app.get("/posts", async (req, res) => {
    try {
         const resultado = await pool.query(`
              SELECT
                    usuarios.id,
                    usuarios.nome,
                    post.titulo,
                    post.conteudo,
                    post.criado_em
                    post.id AS post_id
                FROM post
                JOIN usuarios
                ON post.usuario_id = usuarios.id
                ORDER BY post.criado_em DESC
            `);
         res.json(resultado.rows);
    } catch (erro) {       
        res.status(500).json({error: "Erro ao buscar os postagens" });
    }
} );


 app.post("/posts", auth, validarPost, async (req, res) =>{
     try{
         const {titulo, conteudo, usuario_id} = req.body;
         const resultado = await pool.query(`
             INSERT INTO post (titulo, conteudo, usuario_id)
             VALUES ($1, $2, $3) RETURNING *
         `, [titulo, conteudo, req.usuario.id]);
         res.status(201).json({
             mensagem: "Postagem criada com sucesso",
             post: resultado.rows[0],
         });
     }catch (erro){
        res.status(500).json({
             erro: "Erro ao criar postagem",
         });
     }
 })


// criando rota PUT - Atualizaçao
app.put("/posts/:id", auth, validarPost, async (req, res) =>{
    try{
        const {id} = req.params;
        const {titulo, conteudo} = req.body;

        const post = await pool.query(`SELECT * FROM post WHERE id=$1`, [id]);

        if(post.rows.length === 0){
            return res.status(404).json({mensagem: "post não encontrado"});
        }

        if(post.rows[0].usuario_id !== req.usuario.id){
            return res.status(403).json({ mensagem: "Sem permissao"});
        }

        const resultado = await pool.query(
            `UPDATE post SET titulo = $1, conteudo = $2 WHERE id = $3 RETURNING *`,
            [titulo, conteudo, id]
        );
        res.status(200).json({
            mensagem: "Postagem atualizada com sucesso",
            post: resultado.rows[0],
        });
    } catch (erro) {
        res.status(500).json({
            erro: "Erro ao atualizar postagem",
        });
    }
})

app.delete("/posts/:id", async (req, res) => {
    try {
        const {id} = req.params;

        const post = await pool.query(`SELECT * FROM post WHERE id=$1`, [id]);

        if(post.rows.length === 0){
            return res.status(404).json({mensagem: "post não encontrado"});
        }

        if(post.rows[0].usuario_id !== req.usuario.id){
            return res.status(403).json({ mensagem: "Sem permissao"});
        }


        const resultado = await pool.query(
            `DELETE FROM post WHERE id = $1 RETURNIG*`,
            [id],
        );

        res.json({
            mensagem: "Postagem deletada com sucesso",
            post: resultado.rows[0],

        });
    } catch (erro) {
        res.status(500).json({
            erro: "Erro ao deletar postagem",
        });
    }
})

module.exports = app;