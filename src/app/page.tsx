'use client';
import { useState } from 'react';
import styles from './page.module.css';

export default function Home() {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('flat');
  const [color, setColor] = useState('colorful');
  const [size, setSize] = useState('128');
  const [icons, setIcons] = useState([]);
  const [loading, setLoading] = useState(false);

  async function generateIcon() {
    if (!prompt.trim()) return alert('説明を入力してください');
    setLoading(true);

    const res = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, style, color, size }),
    });

    const data = await res.json();
    if (data.svg) {
      setIcons(prev => [{ prompt, style, color, size, svg: data.svg, id: Date.now() }, ...prev]);
    }
    setLoading(false);
  }

  function downloadIcon(icon) {
    const blob = new Blob([icon.svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = icon.prompt + '.svg';
    a.click();
  }

  return (
    <main style={{ maxWidth: 800, margin: '0 auto', padding: '2rem' }}>
      <h1>🎨 イラストアイコンジェネレーター</h1>

      <textarea
        value={prompt}
        onChange={e => setPrompt(e.target.value)}
        placeholder="例：かわいいネコ、コーヒーカップ、宇宙ロケット"
        rows={3}
        style={{ width: '100%', padding: 10, fontSize: 14, marginBottom: 10 }}
      />

      <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
        <select value={style} onChange={e => setStyle(e.target.value)}>
          <option value="flat">フラット</option>
          <option value="outline">アウトライン</option>
          <option value="cute">キュート</option>
          <option value="minimal">ミニマル</option>
        </select>
        <select value={color} onChange={e => setColor(e.target.value)}>
          <option value="colorful">カラフル</option>
          <option value="monochrome">モノクロ</option>
          <option value="pastel">パステル</option>
          <option value="vibrant">ビビッド</option>
        </select>
        <select value={size} onChange={e => setSize(e.target.value)}>
          <option value="128">128px</option>
          <option value="64">64px</option>
          <option value="256">256px</option>
        </select>
      </div>

      <button onClick={generateIcon} disabled={loading} style={{ padding: '10px 24px', fontSize: 14 }}>
        {loading ? '生成中...' : '✨ アイコンを生成する'}
      </button>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 24 }}>
        {icons.map(icon => (
          <div key={icon.id} style={{ border: '1px solid #ddd', borderRadius: 8, padding: 12, textAlign: 'center' }}>
            <div dangerouslySetInnerHTML={{ __html: icon.svg }} style={{ width: 100, height: 100 }} />
            <p style={{ fontSize: 12, margin: '6px 0' }}>{icon.prompt}</p>
            <button onClick={() => downloadIcon(icon)} style={{ fontSize: 11 }}>DL</button>
          </div>
        ))}
      </div>
    </main>
  );
}