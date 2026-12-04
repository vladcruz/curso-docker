import os
import json
import uuid
from flask import Flask, render_template, request, redirect, url_for, jsonify

app = Flask(__name__)

# Caminho onde as tarefas serão salvas
DATA_FILE = "data/tasks.json"

STATUS_OPCOES = ["Novo", "Em andamento", "Cancelado", "Completo"]

def load_data():
    if not os.path.exists(DATA_FILE):
        return []
    with open(DATA_FILE, "r", encoding="utf-8") as f:
        try:
            return json.load(f)
        except json.JSONDecodeError:
            return []

def save_data(tasks):
    os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(tasks, f, indent=4, ensure_ascii=False)

# Rota Principal: Listar e Adicionar Tarefas
@app.route("/", methods=["GET", "POST"])
def index():
    tasks = load_data()
    if request.method == "POST":
        titulo = request.form.get("titulo")
        if titulo and titulo.strip():
            nova_tarefa = {
                "id": str(uuid.uuid4())[:8],
                "titulo": titulo.strip(),
                "status": "Novo"
            }
            tasks.append(nova_tarefa)
            save_data(tasks)
        return redirect(url_for("index"))
    
    return render_template("index.html", tasks=tasks, status_opcoes=STATUS_OPCOES)

# Rota para Editar Título e Status da Tarefa
@app.route("/editar/<task_id>", methods=["POST"])
def editar(task_id):
    tasks = load_data()
    novo_titulo = request.form.get("titulo")
    novo_status = request.form.get("status")
    
    for task in tasks:
        if task["id"] == task_id:
            if novo_titulo and novo_titulo.strip():
                task["titulo"] = novo_titulo.strip()
            if novo_status in STATUS_OPCOES:
                task["status"] = novo_status
            break
            
    save_data(tasks)
    return redirect(url_for("index"))

# Rota para Apagar Tarefa
@app.route("/apagar/<task_id>", methods=["POST"])
def apagar(task_id):
    tasks = load_data()
    tasks = [t for t in tasks if t["id"] != task_id]
    save_data(tasks)
    return redirect(url_for("index"))

# Rota Bônus de API (Retorna os dados brutos em JSON)
@app.route("/api/tarefas", methods=["GET"])
def api_tarefas():
    return jsonify({
        "total": len(load_data()),
        "tarefas": load_data()
    })

if __name__ == "__main__":
    # host="0.0.0.0" permite acesso externo ao contêiner
    app.run(host="0.0.0.0", port=5000, debug=True)