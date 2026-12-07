import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';

type Health = { status: string; checks: Record<string, string> };
type Message = { id: string; content: string; sentAt: string; receivedAt: string };

export default function App() {
  const [health, setHealth] = useState<Health | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [content, setContent] = useState('HR projesinden ilk mesaj');
  const [pending, setPending] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const refresh = useCallback(async (signal: AbortSignal) => {
    let observedHealth: Health | null = null;
    try {
      const [healthResponse, messagesResponse] = await Promise.all([
        fetch('/health/ready', { signal }),
        fetch('/api/diagnostics/messages/', { signal }),
      ]);
      const status = await healthResponse.json() as Health;
      observedHealth = status;
      setHealth(status);
      if (!healthResponse.ok || !messagesResponse.ok) throw new Error('Servislerden biri hazır değil.');
      setMessages(await messagesResponse.json() as Message[]);
      setError('');
    } catch (reason) {
      if (signal.aborted) return;
      setHealth(observedHealth);
      setError(reason instanceof Error ? reason.message : 'API bağlantısı kurulamadı.');
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void refresh(controller.signal);
    const interval = window.setInterval(() => void refresh(controller.signal), 5000);
    return () => { controller.abort(); window.clearInterval(interval); };
  }, [refresh]);

  useEffect(() => {
    if (!pending) return;
    const controller = new AbortController();
    const startedAt = Date.now();
    const interval = window.setInterval(async () => {
      try {
        const response = await fetch(`/api/diagnostics/messages/${pending}`, { signal: controller.signal });
        if (response.ok) {
          const stored = await response.json() as Message;
          setMessages(current => [stored, ...current.filter(message => message.id !== stored.id)].slice(0, 20));
          setNotice('Mesaj Kafka üzerinden alındı ve MSSQL’e kaydedildi.');
          setPending(null);
        } else if (response.status !== 404) {
          throw new Error('Mesajın kayıt durumu okunamadı.');
        } else if (Date.now() - startedAt > 60000) {
          setNotice('Mesaj kuyrukta; işlenmesi beklenenden uzun sürüyor. Kayıtları yenileyerek kontrol edebilirsiniz.');
          setPending(null);
        }
      } catch (reason) {
        if (!controller.signal.aborted) {
          setError(reason instanceof Error ? reason.message : 'Mesajın durumu okunamadı.');
          setPending(null);
        }
      }
    }, 1000);
    return () => { controller.abort(); window.clearInterval(interval); };
  }, [pending]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch('/api/diagnostics/messages/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      });
      if (!response.ok) throw new Error('Mesaj gönderilemedi. Servis durumlarını kontrol edip yeniden deneyin.');
      const message = await response.json() as Message;
      setPending(message.id);
      setNotice('Kafka mesajı kabul etti. MSSQL kaydı bekleniyor…');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Bağlantı kurulamadı.');
    } finally {
      setSending(false);
    }
  }

  const services = [
    { name: '.NET 10 API', detail: 'Uygulama katmanı', ready: health?.status === 'Healthy' },
    { name: 'Apache Kafka', detail: 'Mesaj kuyruğu', ready: health?.checks.kafka === 'Healthy' },
    { name: 'MSSQL', detail: 'Veri katmanı', ready: health?.checks.mssql === 'Healthy' },
  ];

  return (
    <main>
      <header>
        <a className="brand" href="/" aria-label="HR ana sayfa">HR<span> / </span>workspace</a>
        <span className="environment">Geliştirme ortamı</span>
      </header>
      <section className="intro">
        <p className="eyebrow">PROJE BAŞLANGICI</p>
        <h1>Sağlam bir temel.<br /><span>Birlikte büyüyecek.</span></h1>
        <p>HR projesinin teknik altyapısı. Servisleri kontrol edin ve ilk mesajı uçtan uca gönderin.</p>
      </section>
      <section className="services" aria-label="Servis durumları">
        {services.map(service => (
          <article key={service.name}>
            <div className="service-top">
              <span>{service.detail}</span>
              <span className={`dot ${service.ready ? 'ready' : ''}`} />
            </div>
            <h2>{service.name}</h2>
            <p>{service.ready ? 'Bağlantı hazır' : 'Bağlantı bekleniyor'}</p>
          </article>
        ))}
      </section>
      <section className="workspace">
        <article className="panel">
          <p className="eyebrow">01 / MESAJ GÖNDER</p>
          <h2>İlk bağlantıyı test edin</h2>
          <p>Mesaj API’den Kafka’ya gönderilir. Consumer mesajı alır ve veritabanına kaydeder.</p>
          <form onSubmit={event => void send(event)}>
            <label htmlFor="content">Test mesajınız</label>
            <textarea id="content" value={content} onChange={event => setContent(event.target.value)} maxLength={500} required rows={3} />
            <div className="form-footer">
              <span>{content.length}/500</span>
              <button disabled={sending || !!pending || !content.trim()}>
                {sending ? 'Gönderiliyor…' : pending ? 'İşleniyor…' : 'Mesajı gönder ↗'}
              </button>
            </div>
          </form>
          {notice && <p className="notice" role="status">{notice}</p>}
          {error && <p className="error" role="alert">{error}</p>}
        </article>
        <article className="panel">
          <div className="list-header">
            <div>
              <p className="eyebrow">02 / KAYITLARI İZLE</p>
              <h2>İşlenen mesajlar</h2>
            </div>
            <span className="count">{messages.length}</span>
          </div>
          <p>Son 20 kayıt · Her 5 saniyede yenilenir</p>
          {messages.length === 0 ? (
            <div className="empty">
              <span>↳</span>
              <p>Henüz işlenen mesaj yok.<br />İlk mesajınız burada görünecek.</p>
            </div>
          ) : (
            <ul>
              {messages.map(message => (
                <li key={message.id}>
                  <p>{message.content}</p>
                  <time dateTime={message.receivedAt}>{new Date(message.receivedAt).toLocaleString('tr-TR')}</time>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>
      <footer>
        <span>HR Projesi</span>
        <span>React · .NET 10 · Kafka · MSSQL</span>
      </footer>
    </main>
  );
}
