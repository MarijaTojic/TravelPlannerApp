import { useState, useEffect, useRef } from 'react';
import travelPlanService from '../../services/travelPlanService';

function QRCode({ value, size = 180 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!value || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const scale = window.devicePixelRatio || 1;
    canvas.width = size * scale;
    canvas.height = size * scale;
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';
    ctx.scale(scale, scale);

    if (window.QRCode) {
      const qr = window.QRCode.create(value, { errorCorrectionLevel: 'M' });
      const modules = qr.modules;
      const count = modules.size;
      const cellSize = size / count;

      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = 'black';

      for (let r = 0; r < count; r++) {
        for (let c = 0; c < count; c++) {
          if (modules.get(r, c)) {
            ctx.fillRect(c * cellSize, r * cellSize, cellSize, cellSize);
          }
        }
      }
    } else {
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, size, size);
      ctx.fillStyle = '#0a9396';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('QR kod', size / 2, size / 2 - 6);
      ctx.fillText('(ucitavanje...)', size / 2, size / 2 + 10);
    }
  }, [value, size]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        display: 'block',
        margin: '0 auto 16px',
        border: '8px solid white',
        boxShadow: '0 4px 16px rgba(0,0,0,.12)',
        borderRadius: 8,
      }}
    />
  );
}

export default function ShareModal({ planId, onClose }) {
  const [accessType, setAccessType] = useState('view');
  const [shareData, setShareData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [qrLibLoaded, setQrLibLoaded] = useState(false);

  useEffect(() => {
    if (window.QRCode) { setQrLibLoaded(true); return; }
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/qrcode-generator@1.4.4/qrcode.js';
    script.onload = () => setQrLibLoaded(true);
    document.head.appendChild(script);
  }, []);

  const handleGenerate = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await travelPlanService.generateShareLink(planId, accessType);
      setShareData(data);
    } catch (e) {
      setError(e.message || 'Greska pri generisanju linka');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    const url = shareData?.shareUrl || shareData?.token
      ? `${window.location.origin}/shared/${shareData.token}`
      : '';
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareUrl = shareData?.shareUrl ||
    (shareData?.token ? `${window.location.origin}/shared/${shareData.token}` : '');

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">Podijeli plan putovanja</h2>
          <button className="modal-close" onClick={onClose}>X</button>
        </div>

        {!shareData ? (
          <>
            <p style={{ color: 'var(--gray-600)', fontSize: 14, marginBottom: 20 }}>
              Generiši link i QR kod za dijeljenje ovog plana putovanja.
            </p>

            <div className="form-group">
              <label className="form-label">Nivo pristupa</label>
              <div style={{ display: 'flex', gap: 12 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14 }}>
                  <input type="radio" value="view" checked={accessType === 'view'}
                    onChange={e => setAccessType(e.target.value)} />
                  Samo pregled
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 14 }}>
                  <input type="radio" value="edit" checked={accessType === 'edit'}
                    onChange={e => setAccessType(e.target.value)} />
                  Pregled i uredivanje
                </label>
              </div>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={onClose}>Zatvori</button>
              <button className="btn btn-primary" onClick={handleGenerate} disabled={loading}>
                {loading ? 'Generisanje...' : 'Generiši link'}
              </button>
            </div>
          </>
        ) : (
          <>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              {qrLibLoaded && shareUrl ? (
                <QRCodeSimple value={shareUrl} size={180} />
              ) : (
                <div style={{
                  width: 180, height: 180, margin: '0 auto 16px',
                  background: 'var(--gray-100)', borderRadius: 8,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 13, color: 'var(--gray-400)'
                }}>
                  Ucitavanje QR koda...
                </div>
              )}
              <p style={{ fontSize: 13, color: 'var(--gray-400)' }}>
                Skenirajte QR kod ili kopirajte link ispod
              </p>
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <input className="form-control" readOnly value={shareUrl} style={{ flex: 1 }} />
              <button className="btn btn-primary" onClick={handleCopy}>
                {copied ? 'Kopirano' : 'Kopiraj'}
              </button>
            </div>

            <div className="alert alert-warning" style={{ fontSize: 13 }}>
              Pristup: <strong>{accessType === 'view' ? 'Samo pregled' : 'Pregled i uredivanje'}</strong>
            </div>

            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShareData(null)}>Nazad</button>
              <button className="btn btn-primary" onClick={onClose}>Zatvori</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function QRCodeSimple({ value, size = 180 }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current || !value) return;
    ref.current.innerHTML = '';

    try {
      const qr = window.qrcode(0, 'M');
      qr.addData(value);
      qr.make();

      const img = document.createElement('img');
      img.src = qr.createDataURL(4, 0);
      img.style.width = size + 'px';
      img.style.height = size + 'px';
      img.style.borderRadius = '8px';
      ref.current.appendChild(img);
    } catch {
      ref.current.innerHTML = `<div style="width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;background:#f0f4f8;border-radius:8px;font-size:12px;color:#64748b;">QR kod</div>`;
    }
  }, [value, size]);

  return (
    <div ref={ref} style={{
      display: 'inline-block',
      margin: '0 auto 16px',
      border: '8px solid white',
      boxShadow: '0 4px 16px rgba(0,0,0,.12)',
      borderRadius: 8,
    }} />
  );
}