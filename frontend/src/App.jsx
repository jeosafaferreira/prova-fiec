import { useCallback, useEffect, useMemo, useState } from 'react';
import { flexRender, getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { Alert, Button, Dialog, Snackbar, TextField, Table, TableBody, TableCell, TableHead, TableRow } from '@mui/material';
import { AlertCircle, ChevronDown, ClipboardList, Edit3, Plus, Search, Trash2, X } from 'lucide-react';

const api = async (path, options = {}) => {
  const response = await fetch(`/api${path}`, { ...options, headers: { 'Content-Type': 'application/json', ...options.headers } });
  if (!response.ok) {
    let message = 'Não foi possível concluir a operação.';
    try { const body = await response.json(); message = body.erro || body.detail || body.message || message; } catch { /* resposta sem corpo */ }
    throw new Error(message);
  }
  return response.status === 204 ? null : response.json();
};
const date = (value) => value ? new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(value)).replace('.', '') : '—';
const formatDateTime = value => value ? new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value)) : '—';
const initialRequest = { titulo: '', descricao: '', solicitante: '', prioridade: '', status: '', situacao: '' };

function Login({ onLogin }) {
  const [form, setForm] = useState({ user: '', password: '' });
  const [error, setError] = useState('');

  function submit(event) {
    event.preventDefault();
    if (form.user === 'admin' && form.password === 'admin') {
      sessionStorage.setItem('central.auth', '1');
      onLogin();
    } else {
      setError('Login ou senha incorretos.');
    }
  }

  return <main className="login-page">
    <div className="login-card">
      <h1>Central de Serviços</h1>
      <form onSubmit={submit} className="login-form">
        <TextField label="Login" autoFocus autoComplete="username" value={form.user} onChange={event => setForm({ ...form, user: event.target.value })} required fullWidth />
        <TextField label="Senha" type="password" autoComplete="current-password" value={form.password} onChange={event => setForm({ ...form, password: event.target.value })} required fullWidth />
        {error && <p className="form-error" role="alert">{error}</p>}
        <Button variant="contained" className="button primary" type="submit">Entrar</Button>
      </form>
    </div>
  </main>;
}
function Modal({ title, subtitle, onClose, children }) {
  return <Dialog open onClose={onClose} aria-labelledby="modal-title" fullWidth maxWidth="sm">
    <div className="modal-head"><div><h2 id="modal-title">{title}</h2><p>{subtitle}</p></div><button className="icon-button" aria-label="Fechar" onClick={onClose}><X size={19}/></button></div>
    {children}
  </Dialog>;
}
function Select({ label, value, onChange, options, required = true }) {
  return <label>{label}<span className="select-wrap"><select value={value} onChange={onChange} required={required}>{options.map(item => <option key={item.id} value={item.id}>{item.descricao || item.nome}</option>)}</select><ChevronDown size={16}/></span></label>;
}

function RequestForm({ item, options, onClose, onSaved }) {
  const [form, setForm] = useState(item ? { titulo: item.titulo, descricao: item.descricao, solicitante: String(item.solicitanteId), prioridade: String(item.prioridade.id), status: String(item.status.id), situacao: String(item.situacao.id) } : { ...initialRequest, solicitante: String(options.requesters[0]?.id || ''), prioridade: String(options.priorities[0]?.id || ''), status: String(options.statuses[0]?.id || ''), situacao: String(options.situations[0]?.id || '') });
  const [saving, setSaving] = useState(false); const [error, setError] = useState('');
  const set = key => e => setForm({ ...form, [key]: e.target.value });
  async function submit(e) { e.preventDefault(); setSaving(true); setError(''); try { await api(`/requests${item ? `/${item.id}` : ''}`, { method: item ? 'PUT' : 'POST', body: JSON.stringify({ ...form, solicitante: Number(form.solicitante), prioridade: Number(form.prioridade), status: Number(form.status), situacao: Number(form.situacao) }) }); onSaved(item ? 'Solicitação atualizada.' : 'Solicitação criada.'); } catch (err) { setError(err.message); setSaving(false); } }
  return <Modal title={item ? 'Editar solicitação' : 'Nova solicitação'} subtitle="Preencha as informações abaixo para continuar." onClose={onClose}><form onSubmit={submit} className="modal-form"><label>Título<input autoFocus value={form.titulo} onChange={set('titulo')} maxLength={150} placeholder="Ex.: Acesso ao sistema" required /></label><label>Descrição<textarea value={form.descricao} onChange={set('descricao')} placeholder="Descreva o que precisa ser feito" rows="3" required /></label><Select label="Solicitante" value={form.solicitante} onChange={set('solicitante')} options={options.requesters} />{!options.requesters.length && <p className="field-hint">Cadastre um solicitante antes de criar uma solicitação.</p>}<div className="form-grid"><Select label="Prioridade" value={form.prioridade} onChange={set('prioridade')} options={options.priorities}/><Select label="Status" value={form.status} onChange={set('status')} options={options.statuses}/></div><Select label="Situação" value={form.situacao} onChange={set('situacao')} options={options.situations}/>{error && <div className="form-error" role="alert">{error}</div>}<div className="modal-actions"><Button variant="outlined" className="button secondary" type="button" onClick={onClose}>Cancelar</Button><Button type="submit" variant="contained" className="button primary" disabled={saving || !options.requesters.length}>{saving ? 'Salvando...' : 'Salvar solicitação'}</Button></div></form></Modal>;
}

function RequesterForm({ item, onClose, onSaved }) {
  const [form, setForm] = useState({ nome: item?.nome || '', telefone: item?.telefone || '' }); const [error, setError] = useState(''); const [saving, setSaving] = useState(false);
  async function submit(e) { e.preventDefault(); setSaving(true); try { await api(`/requesters${item ? `/${item.id}` : ''}`, { method: item ? 'PUT' : 'POST', body: JSON.stringify(form) }); onSaved(item ? 'Solicitante atualizado.' : 'Solicitante cadastrado.'); } catch (err) { setError(err.message); setSaving(false); } }
  return <Modal title={item ? 'Editar solicitante' : 'Novo solicitante'} subtitle="Mantenha os dados de contato atualizados." onClose={onClose}><form className="modal-form" onSubmit={submit}><label>Nome<input autoFocus required maxLength={150} value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} placeholder="Nome completo"/></label><label>Telefone<input required maxLength={30} type="tel" value={form.telefone} onChange={e => setForm({ ...form, telefone: e.target.value })} placeholder="(00) 00000-0000"/></label>{error && <div className="form-error" role="alert">{error}</div>}<div className="modal-actions"><Button variant="outlined" type="button" className="button secondary" onClick={onClose}>Cancelar</Button><Button type="submit" variant="contained" className="button primary" disabled={saving}>{saving ? 'Salvando...' : 'Salvar solicitante'}</Button></div></form></Modal>;
}

function Badge({ value, type }) { const style = type === 'status' ? ({ Aberta: 'blue', 'Em andamento': 'amber', Concluída: 'green', Cancelada: 'gray' }[value] || 'gray') : ({ Urgente: 'red', Alta: 'orange', Média: 'purple', Baixa: 'gray' }[value] || 'gray'); return <span className={`badge ${style}`}>{type === 'status' && <span className="badge-dot"/>}{value}</span>; }

function DataTable({ columns, data, empty }) {
  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() });
  return <div className="table-scroll"><Table><TableHead>{table.getHeaderGroups().map(group => <TableRow key={group.id}>{group.headers.map(header => <TableCell component="th" scope="col" key={header.id}>{flexRender(header.column.columnDef.header, header.getContext())}</TableCell>)}</TableRow>)}</TableHead><TableBody>{table.getRowModel().rows.map(row => <TableRow key={row.id}>{row.getVisibleCells().map(cell => <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>)}</TableRow>)}</TableBody></Table>{!data.length && <div className="empty"><ClipboardList size={25}/><strong>Nenhum resultado encontrado</strong><span>{empty}</span></div>}</div>;
}

function App() {
  const [logged, setLogged] = useState(() => sessionStorage.getItem('central.auth') === '1');
  const [page, setPage] = useState('requests'); const [data, setData] = useState({ requests: [], requesters: [], priorities: [], statuses: [], situations: [] });
  const [loading, setLoading] = useState(true); const [error, setError] = useState(''); const [search, setSearch] = useState(''); const [statusFilter, setStatusFilter] = useState('');
  const [modal, setModal] = useState(null); const [notification, setNotification] = useState(''); const [deleting, setDeleting] = useState(false);
  const load = useCallback(async () => { setError(''); setLoading(true); try { const [requests, requesters, priorities, statuses, situations] = await Promise.all(['/requests', '/requesters', '/priorities', '/statuses', '/situations'].map(path => api(path))); setData({ requests, requesters, priorities, statuses, situations }); } catch (err) { setError(err.message === 'Failed to fetch' ? 'Não foi possível conectar à API. Verifique se o backend está em execução.' : err.message); } finally { setLoading(false); } }, []);
  useEffect(() => { if (logged) load(); }, [logged, load]);
  function saved(message) { setModal(null); setNotification(message); load(); }
  async function remove() { setDeleting(true); try { await api(`/${modal.kind === 'request' ? 'requests' : 'requesters'}/${modal.item.id}`, { method: 'DELETE' }); saved(modal.kind === 'request' ? 'Solicitação excluída.' : 'Solicitante excluído.'); } catch (err) { setModal({ ...modal, error: err.message }); } finally { setDeleting(false); } }
  const filtered = useMemo(() => { const term = search.trim().toLocaleLowerCase('pt-BR'); if (page === 'requests') return data.requests.filter(item => (!term || `${item.titulo} ${item.id} ${item.solicitante.nome}`.toLocaleLowerCase('pt-BR').includes(term)) && (!statusFilter || String(item.status.id) === statusFilter)); return data.requesters.filter(item => !term || `${item.nome} ${item.telefone}`.toLocaleLowerCase('pt-BR').includes(term)); }, [data, page, search, statusFilter]);
  const requestColumns = [
    { header: 'SOLICITAÇÃO', cell: ({ row }) => <div className="request-title"><button type="button" className="request-link" onClick={() => setModal({ type: 'details', item: row.original })}>{row.original.titulo}</button><span>#{String(row.original.id).padStart(4, '0')}</span></div> },
    { header: 'SOLICITANTE', cell: ({ row }) => <div className="person-cell"><span className="avatar small">{row.original.solicitante.nome.slice(0, 1).toUpperCase()}</span><button type="button" className="request-link" onClick={() => setModal({ type: 'requesterDetails', item: { id: row.original.solicitanteId, ...row.original.solicitante } })}>{row.original.solicitante.nome}</button></div> },
    { header: 'PRIORIDADE', cell: ({ row }) => <Badge value={row.original.prioridade.descricao}/> },
    { header: 'STATUS', cell: ({ row }) => <Badge type="status" value={row.original.status.descricao}/> },
    { header: 'CRIADO EM', cell: ({ row }) => <span className="muted date">{date(row.original.criadoEm)}</span> },
    { id: 'acoes', header: '', cell: ({ row }) => <div className="row-actions"><button className="icon-button" aria-label={`Editar ${row.original.titulo}`} title="Editar" onClick={() => setModal({ type: 'request', item: row.original })}><Edit3 size={16}/></button><button className="icon-button danger-icon" aria-label={`Excluir ${row.original.titulo}`} title="Excluir" onClick={() => setModal({ type: 'delete', kind: 'request', item: row.original })}><Trash2 size={16}/></button></div> },
  ];
  const requesterColumns = [
    { header: 'NOME', cell: ({ row }) => <div className="person-cell"><span className="avatar small">{row.original.nome.slice(0, 1).toUpperCase()}</span><button type="button" className="request-link" onClick={() => setModal({ type: 'requesterDetails', item: row.original })}>{row.original.nome}</button></div> },
    { header: 'TELEFONE', cell: ({ row }) => <span className="muted">{row.original.telefone}</span> },
    { header: 'ID', cell: ({ row }) => <span className="muted">#{String(row.original.id).padStart(4, '0')}</span> },
    { id: 'acoes', header: '', cell: ({ row }) => <div className="row-actions"><button className="icon-button" aria-label={`Editar ${row.original.nome}`} title="Editar" onClick={() => setModal({ type: 'requester', item: row.original })}><Edit3 size={16}/></button><button className="icon-button danger-icon" aria-label={`Excluir ${row.original.nome}`} title="Excluir" onClick={() => setModal({ type: 'delete', kind: 'requester', item: row.original })}><Trash2 size={16}/></button></div> },
  ];
  if (!logged) return <Login onLogin={() => setLogged(true)}/>;

  return <div className="simple-app">
    <header className="simple-header">
      <strong>Central de Serviços</strong>
      <nav aria-label="Navegação principal">
        <button className={page === 'requests' ? 'selected' : ''} onClick={() => { setPage('requests'); setSearch(''); }}>Solicitações</button>
        <button className={page === 'requesters' ? 'selected' : ''} onClick={() => { setPage('requesters'); setSearch(''); }}>Solicitantes</button>
      </nav>
      <Button variant="outlined" className="button secondary" onClick={() => { sessionStorage.removeItem('central.auth'); setLogged(false); }}>Sair</Button>
    </header>
    <main className="simple-main">
      <div className="page-heading">
        <h1>{page === 'requests' ? 'Solicitações' : 'Solicitantes'}</h1>
        <Button variant="contained" className="button primary" onClick={() => setModal({ type: page === 'requests' ? 'request' : 'requester' })}>
          <Plus size={18}/>{page === 'requests' ? 'Nova solicitação' : 'Novo solicitante'}
        </Button>
      </div>
      {error && <div className="alert" role="alert"><AlertCircle size={18}/><span>{error}</span><button onClick={load}>Tentar novamente</button></div>}
      <div className="toolbar simple-toolbar">
        <label className="search"><Search size={18}/><input aria-label="Pesquisar" placeholder={page === 'requests' ? 'Buscar por título, ID ou solicitante' : 'Buscar por nome ou telefone'} value={search} onChange={event => setSearch(event.target.value)}/></label>
        {page === 'requests' && <span className="filter-wrap"><select aria-label="Filtrar por status" value={statusFilter} onChange={event => setStatusFilter(event.target.value)}><option value="">Todos os status</option>{data.statuses.map(item => <option value={item.id} key={item.id}>{item.descricao}</option>)}</select><ChevronDown size={15}/></span>}
      </div>
      <section className="list-panel">
        {loading ? <div className="empty">Carregando dados...</div> : <DataTable columns={page === 'requests' ? requestColumns : requesterColumns} data={filtered} empty={error ? 'Verifique a conexão e tente novamente.' : 'Tente outra busca ou adicione um novo registro.'}/>}
      </section>
    </main>
    <Snackbar open={Boolean(notification)} autoHideDuration={6000} onClose={() => setNotification('')} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
      <Alert severity="success" variant="filled" onClose={() => setNotification('')} role="status">{notification}</Alert>
    </Snackbar>
    {modal?.type === 'requesterDetails' && <Modal title="Dados do solicitante" subtitle={`Solicitante #${modal.item.id}`} onClose={() => setModal(null)}>
      <dl className="request-details">
        <div><dt>Nome</dt><dd>{modal.item.nome}</dd></div>
        <div><dt>Telefone</dt><dd>{modal.item.telefone}</dd></div>
      </dl>
      <div className="details-actions"><Button variant="outlined" className="button secondary" onClick={() => setModal(null)}>Fechar</Button></div>
    </Modal>}
    {modal?.type === 'details' && <Modal title="Detalhes da solicitação" subtitle={`Solicitação #${modal.item.id}`} onClose={() => setModal(null)}>
      <dl className="request-details">
        <div><dt>Título</dt><dd>{modal.item.titulo}</dd></div>
        <div><dt>Descrição</dt><dd className="detail-description">{modal.item.descricao}</dd></div>
        <div><dt>Solicitante</dt><dd>{modal.item.solicitante.nome} (ID {modal.item.solicitanteId})</dd></div>
        <div><dt>Telefone</dt><dd>{modal.item.solicitante.telefone}</dd></div>
        <div><dt>Prioridade</dt><dd>{modal.item.prioridade.descricao} (ID {modal.item.prioridade.id})</dd></div>
        <div><dt>Status</dt><dd>{modal.item.status.descricao} (ID {modal.item.status.id})</dd></div>
        <div><dt>Situação</dt><dd>{modal.item.situacao.descricao} (ID {modal.item.situacao.id})</dd></div>
        <div><dt>Criado em</dt><dd>{formatDateTime(modal.item.criadoEm)}</dd></div>
        <div><dt>Atualizado em</dt><dd>{formatDateTime(modal.item.atualizadoEm)}</dd></div>
      </dl>
      <div className="details-actions"><Button variant="outlined" className="button secondary" onClick={() => setModal(null)}>Fechar</Button></div>
    </Modal>}
    {modal?.type === 'request' && <RequestForm item={modal.item} options={data} onClose={() => setModal(null)} onSaved={saved}/>}
    {modal?.type === 'requester' && <RequesterForm item={modal.item} onClose={() => setModal(null)} onSaved={saved}/>}
    {modal?.type === 'delete' && <Modal title={modal.kind === 'request' ? 'Excluir solicitação?' : 'Excluir solicitante?'} subtitle="Esta ação não pode ser desfeita." onClose={() => setModal(null)}><div className="delete-body"><p>Você está prestes a excluir <strong>{modal.item.titulo || modal.item.nome}</strong>.</p>{modal.error && <div className="form-error" role="alert">{modal.error}</div>}<div className="modal-actions"><Button variant="outlined" className="button secondary" onClick={() => setModal(null)}>Cancelar</Button><Button color="error" variant="contained" className="button destructive" disabled={deleting} onClick={remove}>{deleting ? 'Excluindo...' : 'Sim, excluir'}</Button></div></div></Modal>}
  </div>;
}
export default App;











