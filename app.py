from flask import Flask, render_template, request, jsonify
import json
import os

app = Flask(__name__)

ARQ = "dados.json"

def carregar():
    if os.path.exists(ARQ):
        with open(ARQ, "r") as f:
            return json.load(f)
    return {"alunos": [], "professores": []}

def salvar(dados):
    with open(ARQ, "w") as f:
        json.dump(dados, f)

CURSOS = [
    {"id": 1, "nome": "Programação Python"},
    {"id": 2, "nome": "Desenvolvimento Web"},
    {"id": 3, "nome": "Redes de Computadores"},
    {"id": 4, "nome": "Banco de Dados"},
    {"id": 5, "nome": "Inteligência Artificial"}
]

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/cursos')
def cursos():
    return jsonify(CURSOS)

@app.route('/listar/<tipo>')
def listar(tipo):
    dados = carregar()
    return jsonify(dados.get(tipo, []))

@app.route('/aluno', methods=['POST'])
def aluno():
    dados = carregar()
    d = request.json
    dados['alunos'].append({
        "id": len(dados['alunos'])+1,
        "nome": d['nome'],
        "curso_id": int(d['curso_id'])
    })
    salvar(dados)
    return "ok"

@app.route('/prof', methods=['POST'])
def prof():
    dados = carregar()
    d = request.json
    dados['professores'].append({
        "id": len(dados['professores'])+1,
        "nome": d['nome'],
        "curso_id": int(d['curso_id'])
    })
    salvar(dados)
    return "ok"

@app.route('/delete/<tipo>/<int:id>', methods=['DELETE'])
def deletar(tipo, id):
    dados = carregar()
    dados[tipo] = [x for x in dados[tipo] if x['id'] != id]
    salvar(dados)
    return "ok"

@app.route('/stats_cursos')
def stats():
    dados = carregar()
    resultado = []
    for c in CURSOS:
        qtd = len([a for a in dados['alunos'] if a['curso_id']==c['id']])
        resultado.append({"curso": c['nome'], "qtd": qtd})
    return jsonify(resultado)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000)