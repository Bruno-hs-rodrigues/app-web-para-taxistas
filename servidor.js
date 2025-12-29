const express = require("express");
const db = require("./database.js");
const path = require("path");
const app = express();
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({extended: true}));
app.use(express.json());


app.get("/inicio", (req, res) => {
  res.sendFile(path.join(__dirname, "HTML/inicio.html",));
});

app.get("/fechamento", (req, res) => {
res.sendFile(path.join(__dirname, "HTML/fechamento.html"));
});

app.post("/ln", (req, res) =>{
    const { kmperc, lk, corridasp, corridasd, lc, vgasolina, dinheiro, pix, lucro, dataf } = req.body;
    const sql = `insert into fechamento (kmpercorrido, lucrokm, corridas_pix, corridas_dinheiro, lucro_corrida, vgasolina, dinheiro, pix, lucro, data)
                values (?,?,?,?,?,?,?,?,?,?)`
    db.all(sql,[kmperc, lk, corridasp, corridasd, lc, vgasolina, dinheiro, pix, lucro, dataf],(err, results) =>{
        if (err) {
            console.log("erro: ", err);
            return res.json({msg: "ERRO interno", r: false});
        } else {
            return res.json({r: true, msg: "Salvado com sucesso"})
        };
 });
});


app.post ("/dt", (req, res) => {
    const { r, dataf} = req.body;
    const sql = "select * from fechamento where data = ?";
    db.all(sql, [dataf], (err, results) => {
        if (err) {
            console.log("erro: ", err);
            return res.json({msg: "ERRO interno", r: false});
        };
        if (results.length > 0){
            return res.json({r: true, msg: "ERRO, Data de fechamento já existente"});
        } else {
            return res.json({r:false});
        };
    });
});


app.get("/analise",(req, res) =>{
    res.sendFile(path.join(__dirname, "HTML/analise.html"));
});

app.post("/an", (req, res) => {
const {data1, data2} = req.body;
const sql = `SELECT 
SUM(kmpercorrido) AS tkmp, 
SUM(lucrokm) AS tlkm, 
SUM(corridas_pix) AS tcp,
SUM(corridas_dinheiro) AS tcd,
SUM(lucro_corrida) AS tlc,
SUM(vgasolina)AS tvg,
SUM(dinheiro) AS tdi,
SUM(pix) AS tpi,
SUM(lucro) AS tlu 
FROM fechamento WHERE data BETWEEN ? AND ?`
const sql2 = `SELECT * FROM gastos WHERE data BETWEEN ? AND ?`
    db.all(sql,[data1,data2], (err, row) => {
        if (err) {
            console.log("erro: ", err);
            return res.json({msg: "ERRO interno", r: false});
        };
    db.all(sql2,[data1,data2], (err, result) => {

        if (row.length > 0 || result.lenght > 0){
            return res.json({r: true, dados: row, manutencao: result});
            
        } else {return res.json({r: false, msg: "Nada encontrado"})};
    });
    });

});


app.get("/manutencao", (req, res) =>{
    res.sendFile(path.join(__dirname, "HTML/lancamento.html"));
});

app.post ("/lad", (req, res) => {
    const {data} = req.body;
    const sql = "select * from gastos where data = ?";
    db.all(sql, [data], (err, results) => {
        if (err) {
            console.log("erro: ", err);
            return res.json({msg: "ERRO interno", r: false});
        };
        if (results.length > 0){
            return res.json({r: true, msg: "ERRO, Data de manutenção já existente"});
        } else {
            return res.json({r:false});
        };
    });
});

app.post("/la",(req, res) => {
    const {nome, valor, data} = req.body;
    const sql = "INSERT INTO gastos (nome, valor, data) VALUES (?,?,?)"
    db.all(sql,[nome, valor, data], (err, results) => {
        if (err) {
            console.log("erro: ", err);
            return res.json({msg: "ERRO interno", r: false});

        } else { return res.json({msg: "Salvado com sucesso", r: true})}
    });
});

app.get("/editar", (req, res) => {
    res.sendFile(path.join(__dirname, "HTML/editar.html"));
});

app.post("/edp", (req, res) => {
const {dataf} = req.body;
const sql = "select * from fechamento where data = ?";
const sql2 = "select * from gastos where data = ?";

    db.all(sql,[dataf],(err, res1) => {
        if (err) {
            console.log("erro: ", err);
            return res.json({msg: "ERRO interno", r: false}
            )};
    
    db.all(sql2,[dataf],(err, res2) => {
        if (err) {
            console.log("erro: ", err);
            return res.json({msg: "ERRO interno", r: false}
            )};
            return res.json({gasto: res2, fech: res1});

        });
    });

});

app.get("/editar-fechamento", (req, res) => {
    res.sendFile(path.join(__dirname, "HTML/edtfecha.html"));

});

app.post("/ef", (req, res) => {
const {kmperc, lk, corridasp, corridasd, lc, vgasolina, dinheiro, pix, lucro, data} = req.body;
const sql = "UPDATE fechamento SET kmpercorrido = ?, lucrokm = ?, corridas_pix = ?, corridas_dinheiro = ?, lucro_corrida = ?, vgasolina = ?, dinheiro = ?, pix = ?, lucro = ? WHERE data = ?"
db.run(sql,[kmperc, lk, corridasp, corridasd, lc, vgasolina, dinheiro, pix, lucro, data], function (err){
    if(err){
        console.log("err: ", err);
        return res.json({r: false, msg: "ERRO interno"});
    }
    if (this.changes > 0){
        return res.json({r: true, msg: "Alterado com sucesso"});
    } else { return res.json({r: false, msg: "Não foi possivel salvar" })
    };

    });
});

app.post("/apf", (req, res) => {
    const {data} = req.body;
    const sql = "DELETE FROM fechamento WHERE data = ?"
    db.run (sql,[data], function(err){
    if(err){
        console.log("err: ", err);
        return res.json({r: false, msg: "ERRO interno"});
        };
        if (this.changes > 0){
            return res.json({r: true, msg: `fechamento apagado na data: `});
        } else {
            return res.json({r: false, msg: "ERRO! Não foi possivel apagar"})
        };

    });

});

app.get("/editar-gasto", (req, res) => {
     res.sendFile(path.join(__dirname, "HTML/editlan.html"));
});
app.post("/eg", (req, res) => {
    const {nome, valor, data} = req.body;
    const sql = "UPDATE gastos SET nome = ?, valor = ? WHERE data = ?"
db.run(sql,[nome, valor, data], function (err){
    if(err){
        console.log("err: ", err);
        return res.json({r: false, msg: "ERRO interno"});
    }
    if (this.changes > 0){
        return res.json({r: true, msg: "Alterado com sucesso"});
    } else { return res.json({r: false, msg: "Não foi possivel salvar" })
    };

    });
});

app.post("/ag", (req, res) => {
    const {data} = req.body;
    const sql = "DELETE FROM gastos WHERE data = ?"
    db.run (sql,[data], function(err){
    if(err){
        console.log("err: ", err);
        return res.json({r: false, msg: "ERRO interno"});
        };
        if (this.changes > 0){
            return res.json({r: true, msg: `manutenção apagada na data: `});
        } else {
            return res.json({r: false, msg: "ERRO! Não foi possivel apagar"})
        };

    });

});


app.listen(3000, () => {
    console.log("servidor rodando!!");
});
