let cursosCache = [];
let grafico;

function show(id){
    document.querySelectorAll('.main > div').forEach(x=>x.classList.add('hide'));
    document.getElementById(id).classList.remove('hide');

    if(id === 'dashboard') carregarGrafico();
    if(id === 'alunos') carregarAlunos();
    if(id === 'professores') carregarProf();
}

function carregarCursos(){
    fetch('/cursos').then(r=>r.json()).then(c=>{
        cursosCache = c;

        const aluno = document.getElementById('alunoCurso');
        const filtro = document.getElementById('filtroCurso');
        const prof = document.getElementById('profCurso');

        aluno.innerHTML='';
        filtro.innerHTML='<option value="">Todos</option>';
        prof.innerHTML='';

        c.forEach(x=>{
            aluno.innerHTML+=`<option value="${x.id}">${x.nome}</option>`;
            filtro.innerHTML+=`<option value="${x.id}">${x.nome}</option>`;
            prof.innerHTML+=`<option value="${x.id}">${x.nome}</option>`;
        });
    });
}

function addAluno(){
    fetch('/aluno',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
            nome:document.getElementById('alunoNome').value,
            curso_id:document.getElementById('alunoCurso').value
        })
    }).then(()=>{
        carregarAlunos();
        carregarGrafico();
    });
}

function carregarAlunos(){
    fetch('/listar/alunos').then(r=>r.json()).then(lista=>{
        const div = document.getElementById('listaAlunos');
        const busca = document.getElementById('buscaAluno').value.toLowerCase();
        const filtro = document.getElementById('filtroCurso').value;

        div.innerHTML='';

        lista
        .filter(a => a.nome.toLowerCase().includes(busca))
        .filter(a => !filtro || a.curso_id == filtro)
        .forEach(a=>{
            const curso = cursosCache.find(c=>c.id==a.curso_id)?.nome;

            div.innerHTML+=`
                <div class="card">
                    <strong>${a.nome}</strong><br>
                    ${curso}<br>
                    <button onclick="deletarAluno(${a.id})">Excluir</button>
                </div>
            `;
        });
    });
}

function deletarAluno(id){
    fetch(`/delete/alunos/${id}`,{method:'DELETE'})
    .then(()=>{
        carregarAlunos();
        carregarGrafico();
    });
}

/* -------- PROFESSORES -------- */

function addProf(){
    fetch('/prof',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({
            nome:document.getElementById('profNome').value,
            curso_id:document.getElementById('profCurso').value
        })
    }).then(()=>{
        carregarProf();
    });
}

function carregarProf(){
    fetch('/listar/professores').then(r=>r.json()).then(lista=>{
        const div = document.getElementById('listaProf');
        div.innerHTML='';

        lista.forEach(p=>{
            const curso = cursosCache.find(c=>c.id==p.curso_id)?.nome;

            div.innerHTML+=`
                <div class="card">
                    <strong>${p.nome}</strong><br>
                    ${curso}<br>
                    <button onclick="deletarProf(${p.id})">Excluir</button>
                </div>
            `;
        });
    });
}

function deletarProf(id){
    fetch(`/delete/professores/${id}`,{method:'DELETE'})
    .then(()=>{
        carregarProf();
    });
}

/* -------- DASHBOARD -------- */

function carregarGrafico(){
    fetch('/stats_cursos').then(r=>r.json()).then(d=>{
        const ctx = document.getElementById('graficoCursos');

        if(grafico) grafico.destroy();

        grafico = new Chart(ctx,{
            type:'bar',
            data:{
                labels: d.map(x=>x.curso),
                datasets:[{
                    label:'Alunos por curso',
                    data: d.map(x=>x.qtd)
                }]
            }
        });
    });
}

/* -------- INIT -------- */

document.addEventListener("DOMContentLoaded", ()=>{
    carregarCursos();
    carregarAlunos();
    carregarProf();
    carregarGrafico();

    document.getElementById('buscaAluno').addEventListener('input', carregarAlunos);
    document.getElementById('filtroCurso').addEventListener('change', carregarAlunos);
});