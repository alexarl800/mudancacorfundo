//lista para armazenar as tarefas 
let tarefas = [];
//todas, pendentes, concluidas
let filtroAtual = 'todas';
//salvar as tarefas
function salvarTarefas() {
  localStorage.setItem('tarefas', JSON.stringify(tarefas));
}
//carrega as tarefas e atualiza na tela
function carregarTarefas() {
  const armazenadas = localStorage.getItem('tarefas');
  if (armazenadas) tarefas = JSON.parse(armazenadas);
  atualizarLista();
}
//adicionar uma nova tarefa aqui é onde você adiciona a tarefa que quiser
function adicionarTarefa() {
  const entrada = document.getElementById('entradaTarefa');
  const texto = entrada.value.trim();
  if (!texto) return; // ignora se não tiver nenhuma tarefa
  tarefas.push({ texto, concluida: false });
  salvarTarefas();
  atualizarLista();
  entrada.value = '';
  entrada.focus();
}
//deixa a tarefa a mostra
function exibirTarefa(tarefa, indice) {
  const li = document.createElement('li');
  li.className = 'list-group-item d-flex justify-content-between align-items-center fade-in';
  li.setAttribute('data-id', indice);
  
// Remove estilos anteriores e aplica o correto utilizei classe contextual do próprio bootstrap
  li.classList.remove('list-group-item-success', 'list-group-item-danger');
  li.classList.add(tarefa.concluida ? 'list-group-item-danger' : 'list-group-item-success');

  const span = document.createElement('span');
  span.textContent = tarefa.texto;
  span.style.cursor = 'pointer';

//estilo quando a tarefa está concluída
  if (tarefa.concluida) span.classList.add('concluida');
  
// clique para marcar ou desmarcar
  span.onclick = () => {
    tarefas[indice].concluida = !tarefas[indice].concluida;
    salvarTarefas();
    atualizarLista();
  };
// clique para edição da tarefa 
  span.ondblclick = () => {
    const input = document.createElement('input');
    input.className = 'editando';
    input.value = tarefa.texto;
// salva edição
    input.onblur = () => {
      const novoTexto = input.value.trim();
      if (novoTexto !== '') {
        tarefas[indice].texto = novoTexto;
        salvarTarefas();
        atualizarLista();
      }
    };

// enter para também salvar 
    input.onkeypress = (e) => {
      if (e.key === 'Enter') input.blur();
    };

    li.replaceChild(input, span);
    input.focus();
  };

// botão para remover a tarefa 
  const botaoRemover = document.createElement('button');
  botaoRemover.className = 'btn btn-danger btn-sm';
  botaoRemover.textContent = 'Remover';

// animação de remoção de tarefa
  botaoRemover.onclick = () => {
    li.classList.add('fade-out');
    setTimeout(() => {
      tarefas.splice(indice, 1);
      salvarTarefas();
      atualizarLista();
    }, 300);
  };
//monta a tarefa na lista 
  li.appendChild(span);
  li.appendChild(botaoRemover);
  document.getElementById('listaTarefas').appendChild(li);
}
// atualiza a lista com base no filtro atual
function atualizarLista() {
  const lista = document.getElementById('listaTarefas');
  lista.innerHTML = '';
  // atualiza o botão de filtro ativo
  document.querySelectorAll('.filtros .btn').forEach(btn => btn.classList.remove('active'));
  document.querySelector(`.filtros .btn[onclick*="${filtroAtual}"]`).classList.add('active');
  // exibi as tarefas assim que você filtrar
  tarefas.forEach((tarefa, indice) => {
    const mostrar =
      filtroAtual === 'todas' ||
      (filtroAtual === 'pendentes' && !tarefa.concluida) ||
      (filtroAtual === 'concluidas' && tarefa.concluida);
    if (mostrar) exibirTarefa(tarefa, indice);
  });

  // Reativar drag and drop após renderização
  Sortable.create(lista, {
    animation: 150,
    onEnd: function (evt) {
      const [moved] = tarefas.splice(evt.oldIndex, 1);
      tarefas.splice(evt.newIndex, 0, moved);
      salvarTarefas();
      atualizarLista();
    }
  });
}
// limpar todas as tarefas que já foram feitas
function limparConcluidas() {
  tarefas = tarefas.filter(tarefa => !tarefa.concluida);
  salvarTarefas();
  atualizarLista();
}
// adicionar tarefa com a tecla enter
document.getElementById('entradaTarefa').addEventListener('keypress', function (e) {
  if (e.key === 'Enter') adicionarTarefa();
});
// carrega tarefas ao  iniciar a página 
window.onload = carregarTarefas;