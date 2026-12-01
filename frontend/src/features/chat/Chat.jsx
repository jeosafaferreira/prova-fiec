import { useEffect, useRef, useState } from 'react';
import { Alert, Button, CircularProgress, TextField } from '@mui/material';
import { MessageCircle, Send, X } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import api from '../../api';
import './Chat.css';

export default function Chat({ onResponse }) {
  const [aberto, setAberto] = useState(false);
  const [mensagem, setMensagem] = useState('');
  const [mensagens, setMensagens] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState('');
  const fimDaConversa = useRef(null);

  useEffect(() => {
    if (aberto) fimDaConversa.current?.scrollIntoView({ block: 'nearest' });
  }, [aberto, mensagens, enviando]);

  async function enviar(event) {
    event.preventDefault();
    const texto = mensagem.trim();
    if (!texto || enviando) return;

    setErro('');
    setEnviando(true);
    setMensagem('');
    setMensagens(anteriores => [...anteriores, { autor: 'usuario', texto }]);

    try {
      const resposta = await api('/chat', {
        method: 'POST',
        body: JSON.stringify({ mensagem: texto, historico: mensagens.slice(-10) }),
      });
      setMensagens(anteriores => [...anteriores, { autor: 'assistente', texto: resposta.resposta }]);
      onResponse?.();
    } catch (error) {
      setErro(error.message === 'Failed to fetch'
        ? 'Não foi possível conectar ao assistente. Tente novamente.'
        : error.message);
      setMensagens(anteriores => anteriores.slice(0, -1));
      setMensagem(texto);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="chat-flutuante">
      <section id="chat-painel" className="chat" aria-labelledby="chat-titulo" hidden={!aberto}>
      <div className="chat-cabecalho">
        <h2 id="chat-titulo">Assistente</h2>
        <button type="button" className="icon-button" aria-label="Fechar assistente" onClick={() => setAberto(false)}><X size={20} /></button>
      </div>

      <div className="chat-conversa" role="log" aria-label="Conversa com o assistente" aria-live="polite">
        {mensagens.map((item, index) => (
          <div className={`chat-mensagem chat-mensagem--${item.autor}`} key={index}>
            <strong>{item.autor === 'usuario' ? 'Você' : 'Assistente'}</strong>
            {item.autor === 'assistente' ? <ReactMarkdown skipHtml>{item.texto}</ReactMarkdown> : <p>{item.texto}</p>}
          </div>
        ))}
        {enviando && <div className="chat-carregando"><CircularProgress size={18} aria-label="Aguardando resposta" />Aguardando resposta...</div>}
        <div ref={fimDaConversa} />
      </div>

      {erro && <Alert severity="error" role="alert" className="chat-erro">{erro}</Alert>}
      <form className="chat-formulario" onSubmit={enviar}>
        <TextField
          label="Mensagem"
          multiline
          rows={2}
          value={mensagem}
          onChange={event => setMensagem(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              event.target.form?.requestSubmit();
            }
          }}
          disabled={enviando}
          fullWidth
          size="small"
        />
        <Button type="submit" variant="contained" disabled={enviando || !mensagem.trim()} endIcon={<Send size={17} />}>
          Enviar
        </Button>
      </form>
      </section>
      <button type="button" className="chat-abrir" aria-label={aberto ? 'Fechar assistente' : 'Abrir assistente'} aria-expanded={aberto} aria-controls="chat-painel" onClick={() => setAberto(!aberto)}>
        {aberto ? <X size={22} /> : <MessageCircle size={22} />}
      </button>
    </div>
  );
}






