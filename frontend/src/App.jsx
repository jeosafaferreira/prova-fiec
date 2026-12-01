import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Button, Snackbar } from '@mui/material';
import { AlertCircle, ChevronDown, Plus, Search } from 'lucide-react';
import api from './api';
import AppModal from './components/AppModal';
import Login from './features/auth/Login';
import RequestTable from './features/requests/RequestTable';
import RequesterTable from './features/requesters/RequesterTable';
import Chat from './features/chat/Chat';

const initialData = { requests: [], requesters: [], priorities: [], statuses: [], situations: [] };

export default function App() {
  const [logged, setLogged] = useState(() => sessionStorage.getItem('central.auth') === '1');
  const [page, setPage] = useState('requests');
  const [data, setData] = useState(initialData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modal, setModal] = useState(null);
  const [notification, setNotification] = useState('');
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const [requests, requesters, priorities, statuses, situations] = await Promise.all(
        ['/requests', '/requesters', '/priorities', '/statuses', '/situations'].map(path => api(path)),
      );
      setData({ requests, requesters, priorities, statuses, situations });
    } catch (err) {
      setError(err.message === 'Failed to fetch'
        ? 'Não foi possível conectar à API. Verifique se o backend está em execução.'
        : err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (logged) load();
  }, [logged, load]);

  function saved(message) {
    setModal(null);
    setNotification(message);
    load();
  }

  async function remove() {
    setDeleting(true);
    try {
      const resource = modal.kind === 'request' ? 'requests' : 'requesters';
      await api(`/${resource}/${modal.item.id}`, { method: 'DELETE' });
      saved(modal.kind === 'request' ? 'Solicitação excluída.' : 'Solicitante excluído.');
    } catch (err) {
      const message = modal.kind === 'requester' && err.status === 409
        ? 'Não é possível excluir este solicitante porque ele possui solicitações vinculadas.'
        : err.message;
      setModal({ ...modal, error: message });
    } finally {
      setDeleting(false);
    }
  }

  const filtered = useMemo(() => {
    const term = search.trim().toLocaleLowerCase('pt-BR');
    if (page === 'requests') {
      return data.requests.filter(item => (
        (!term || `${item.titulo} ${item.id} ${item.solicitante.nome}`.toLocaleLowerCase('pt-BR').includes(term))
        && (!statusFilter || String(item.status.id) === statusFilter)
      ));
    }
    return data.requesters.filter(item => !term || `${item.nome} ${item.telefone}`.toLocaleLowerCase('pt-BR').includes(term));
  }, [data, page, search, statusFilter]);

  function navigate(destination) {
    setPage(destination);
    setSearch('');
  }

  if (!logged) return <Login onLogin={() => setLogged(true)} />;

  return (
    <div className="simple-app">
      <header className="simple-header">
        <strong>Central de Serviços - FIEC</strong>
        <nav aria-label="Navegação principal">
          <button className={page === 'requests' ? 'selected' : ''} onClick={() => navigate('requests')}>Solicitações</button>
          <button className={page === 'requesters' ? 'selected' : ''} onClick={() => navigate('requesters')}>Solicitantes</button>
        </nav>
        <Button variant="outlined" className="button secondary" onClick={() => { sessionStorage.removeItem('central.auth'); setLogged(false); }}>Sair</Button>
      </header>
      <main className="simple-main">
        <div className="page-heading">
          <h1>{page === 'requests' ? 'Solicitações' : 'Solicitantes'}</h1>
          <Button variant="contained" className="button primary" onClick={() => setModal({ type: page === 'requests' ? 'request' : 'requester' })}>
            <Plus size={18} />{page === 'requests' ? 'Nova solicitação' : 'Novo solicitante'}
          </Button>
        </div>
        {error && <div className="alert" role="alert"><AlertCircle size={18} /><span>{error}</span><button onClick={load}>Tentar novamente</button></div>}
        <div className="toolbar simple-toolbar">
          <label className="search">
            <Search size={18} />
            <input aria-label="Pesquisar" placeholder={page === 'requests' ? 'Buscar por título, ID ou solicitante' : 'Buscar por nome ou telefone'} value={search} onChange={event => setSearch(event.target.value)} />
          </label>
          {page === 'requests' && <span className="filter-wrap">
            <select aria-label="Filtrar por status" value={statusFilter} onChange={event => setStatusFilter(event.target.value)}>
              <option value="">Todos os status</option>
              {data.statuses.map(item => <option value={item.id} key={item.id}>{item.descricao}</option>)}
            </select>
            <ChevronDown size={15} />
          </span>}
        </div>
        <section className="list-panel">
          {loading ? <div className="empty">Carregando dados...</div> : page === 'requests'
            ? <RequestTable requests={filtered} error={error} onModal={setModal} />
            : <RequesterTable requesters={filtered} error={error} onModal={setModal} />}
        </section>
      </main>
      <Chat onResponse={load} />
      <Snackbar open={Boolean(notification)} autoHideDuration={6000} onClose={() => setNotification('')} anchorOrigin={{ vertical: 'top', horizontal: 'right' }}>
        <Alert severity="success" variant="filled" onClose={() => setNotification('')} role="status">{notification}</Alert>
      </Snackbar>
      <AppModal modal={modal} options={data} deleting={deleting} onClose={() => setModal(null)} onSaved={saved} onDelete={remove} />
    </div>
  );
}




